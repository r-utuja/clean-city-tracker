package com.cleancity.pune.dsa.graph;

import com.cleancity.pune.dto.response.RouteResponse;
import com.cleancity.pune.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class DijkstraRouteService {
    private final PuneRouteGraph graph;

    public DijkstraRouteService(PuneRouteGraph graph) {
        this.graph = graph;
    }

    public RouteResponse shortestPath(String start, String end) {
        String startKey = start == null ? "" : start.toLowerCase();
        String endKey = end == null ? "" : end.toLowerCase();

        if (graph.node(startKey) == null || graph.node(endKey) == null) {
            throw new ResourceNotFoundException("Unknown route graph node");
        }

        Map<String, Double> distances = new HashMap<>();
        Map<String, String> previous = new HashMap<>();
        PriorityQueue<RouteCandidate> queue = new PriorityQueue<>(Comparator.comparingDouble(RouteCandidate::distance));

        for (String node : graph.adjacencyList().keySet()) {
            distances.put(node, Double.POSITIVE_INFINITY);
        }
        distances.put(startKey, 0.0);
        queue.offer(new RouteCandidate(startKey, 0.0));

        while (!queue.isEmpty()) {
            RouteCandidate current = queue.poll();
            if (current.distance() > distances.get(current.node())) {
                continue;
            }
            if (current.node().equals(endKey)) {
                break;
            }
            for (GraphEdge edge : graph.adjacencyList().getOrDefault(current.node(), List.of())) {
                double nextDistance = current.distance() + edge.distanceKm();
                if (nextDistance < distances.get(edge.to())) {
                    distances.put(edge.to(), nextDistance);
                    previous.put(edge.to(), current.node());
                    queue.offer(new RouteCandidate(edge.to(), nextDistance));
                }
            }
        }

        if (!distances.containsKey(endKey) || distances.get(endKey).isInfinite()) {
            throw new ResourceNotFoundException("No route available between selected locations");
        }

        LinkedList<String> path = new LinkedList<>();
        String cursor = endKey;
        while (cursor != null) {
            GraphNode node = graph.node(cursor);
            path.addFirst(node == null ? cursor : node.label());
            cursor = previous.get(cursor);
        }
        return new RouteResponse(path, Math.round(distances.get(endKey) * 10.0) / 10.0);
    }

    private record RouteCandidate(String node, double distance) {
    }
}

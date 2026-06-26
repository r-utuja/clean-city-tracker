package com.cleancity.pune.dsa.graph;

import org.springframework.stereotype.Component;

import java.util.*;

@Component
public class PuneRouteGraph {
    private final Map<String, GraphNode> nodes = new HashMap<>();
    private final Map<String, List<GraphEdge>> adjacencyList = new HashMap<>();

    public PuneRouteGraph() {
        addBidirectionalEdge("shivajinagar", "Shivajinagar", "jm-road", "JM Road", 1.6);
        addBidirectionalEdge("jm-road", "JM Road", "fc-road", "FC Road", 1.1);
        addBidirectionalEdge("fc-road", "FC Road", "kothrud", "Kothrud", 4.8);
        addBidirectionalEdge("shivajinagar", "Shivajinagar", "swargate", "Swargate", 4.2);
        addBidirectionalEdge("swargate", "Swargate", "hadapsar", "Hadapsar", 8.5);
        addBidirectionalEdge("swargate", "Swargate", "katraj", "Katraj", 6.7);
        addBidirectionalEdge("hadapsar", "Hadapsar", "viman-nagar", "Viman Nagar", 7.4);
        addBidirectionalEdge("viman-nagar", "Viman Nagar", "kalyani-nagar", "Kalyani Nagar", 2.0);

        // Additional connections to establish alternative mesh routes
        addBidirectionalEdge("kothrud", "Kothrud", "swargate", "Swargate", 5.5);
        addBidirectionalEdge("fc-road", "FC Road", "shivajinagar", "Shivajinagar", 1.8);
        addBidirectionalEdge("kalyani-nagar", "Kalyani Nagar", "hadapsar", "Hadapsar", 6.2);
        addBidirectionalEdge("jm-road", "JM Road", "swargate", "Swargate", 3.8);
        addBidirectionalEdge("kalyani-nagar", "Kalyani Nagar", "shivajinagar", "Shivajinagar", 5.8);
    }

    public Map<String, List<GraphEdge>> adjacencyList() {
        return Collections.unmodifiableMap(adjacencyList);
    }

    public GraphNode node(String key) {
        return nodes.get(key);
    }

    private void addBidirectionalEdge(String from, String fromLabel, String to, String toLabel, double distanceKm) {
        nodes.putIfAbsent(from, new GraphNode(from, fromLabel));
        nodes.putIfAbsent(to, new GraphNode(to, toLabel));
        adjacencyList.computeIfAbsent(from, ignored -> new ArrayList<>()).add(new GraphEdge(from, to, distanceKm));
        adjacencyList.computeIfAbsent(to, ignored -> new ArrayList<>()).add(new GraphEdge(to, from, distanceKm));
    }
}

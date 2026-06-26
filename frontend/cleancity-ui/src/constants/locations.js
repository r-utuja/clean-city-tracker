export const WARDS = [
  { id: 1, name: 'Shivajinagar-Ghole Road', zone: 'Central' },
  { id: 2, name: 'Kothrud-Bavdhan', zone: 'West' },
  { id: 3, name: 'Hadapsar-Mundhwa', zone: 'East' },
  { id: 4, name: 'Dhankawadi-Katraj', zone: 'South' }
];

export const LOCATIONS = [
  { id: 1, name: 'Shivajinagar', lat: 18.5308, lon: 73.8475, graphNodeKey: 'shivajinagar', wardId: 1, x: 260, y: 100 },
  { id: 2, name: 'JM Road', lat: 18.5204, lon: 73.8412, graphNodeKey: 'jm-road', wardId: 1, x: 240, y: 160 },
  { id: 3, name: 'FC Road', lat: 18.5202, lon: 73.8419, graphNodeKey: 'fc-road', wardId: 1, x: 180, y: 160 },
  { id: 4, name: 'Kothrud', lat: 18.5074, lon: 73.8077, graphNodeKey: 'kothrud', wardId: 2, x: 80, y: 200 },
  { id: 5, name: 'Swargate', lat: 18.5018, lon: 73.8636, graphNodeKey: 'swargate', wardId: 4, x: 300, y: 240 },
  { id: 6, name: 'Hadapsar', lat: 18.5089, lon: 73.9259, graphNodeKey: 'hadapsar', wardId: 3, x: 520, y: 240 },
  { id: 7, name: 'Katraj', lat: 18.4529, lon: 73.8652, graphNodeKey: 'katraj', wardId: 4, x: 300, y: 320 },
  { id: 8, name: 'Viman Nagar', lat: 18.5679, lon: 73.9143, graphNodeKey: 'viman-nagar', wardId: 3, x: 480, y: 80 },
  { id: 9, name: 'Kalyani Nagar', lat: 18.5481, lon: 73.9033, graphNodeKey: 'kalyani-nagar', wardId: 3, x: 400, y: 110 }
];

export const GRAPH_CONNECTIONS = [
  { from: 'shivajinagar', to: 'jm-road', distance: 1.6 },
  { from: 'jm-road', to: 'fc-road', distance: 1.1 },
  { from: 'fc-road', to: 'kothrud', distance: 4.8 },
  { from: 'shivajinagar', to: 'swargate', distance: 4.2 },
  { from: 'swargate', to: 'hadapsar', distance: 8.5 },
  { from: 'swargate', to: 'katraj', distance: 6.7 },
  { from: 'hadapsar', to: 'viman-nagar', distance: 7.4 },
  { from: 'viman-nagar', to: 'kalyani-nagar', distance: 2.0 },
  
  // Expanded mesh edges to provide alternative routes
  { from: 'kothrud', to: 'swargate', distance: 5.5 },
  { from: 'fc-road', to: 'shivajinagar', distance: 1.8 },
  { from: 'kalyani-nagar', to: 'hadapsar', distance: 6.2 },
  { from: 'jm-road', to: 'swargate', distance: 3.8 },
  { from: 'kalyani-nagar', to: 'shivajinagar', distance: 5.8 }
];

export function calculateMultiplePaths(startKey, endKey) {
  const start = startKey.toLowerCase();
  const end = endKey.toLowerCase();

  // Build graph adjacency list
  const graph = {};
  LOCATIONS.forEach(loc => {
    graph[loc.graphNodeKey] = [];
  });

  GRAPH_CONNECTIONS.forEach(conn => {
    if (graph[conn.from]) graph[conn.from].push({ to: conn.to, dist: conn.distance });
    if (graph[conn.to]) graph[conn.to].push({ to: conn.from, dist: conn.distance });
  });

  if (!graph[start] || !graph[end]) {
    throw new Error('Unknown start or destination location.');
  }

  const allPaths = [];

  function dfs(current, target, visited, currentPath, currentDist) {
    if (current === target) {
      allPaths.push({
        pathKeys: [...currentPath],
        totalDistanceKm: Math.round(currentDist * 10) / 10
      });
      return;
    }

    visited.add(current);

    for (const edge of graph[current]) {
      if (!visited.has(edge.to)) {
        currentPath.push(edge.to);
        dfs(edge.to, target, visited, currentPath, currentDist + edge.dist);
        currentPath.pop();
      }
    }

    visited.add(current); // Wait, we should unvisit current node after backtracking!
    visited.delete(current);
  }

  const visitedNodes = new Set();
  dfs(start, end, visitedNodes, [start], 0);

  if (allPaths.length === 0) {
    throw new Error('No route available between selected locations.');
  }

  // Sort paths by distance ascending
  allPaths.sort((a, b) => a.totalDistanceKm - b.totalDistanceKm);

  // Take unique path keys sequences (up to 3 routes)
  const uniquePaths = [];
  const seenPaths = new Set();

  for (const p of allPaths) {
    const pathString = p.pathKeys.join('-');
    if (!seenPaths.has(pathString)) {
      seenPaths.add(pathString);
      uniquePaths.push(p);
    }
    if (uniquePaths.length >= 3) break;
  }

  const labelMap = {};
  LOCATIONS.forEach(loc => {
    labelMap[loc.graphNodeKey] = loc.name;
  });

  return uniquePaths.map((p, idx) => ({
    id: idx + 1,
    name: idx === 0 ? 'Shortest Route (Optimal)' : `Alternative Route ${String.fromCharCode(65 + idx - 1)}`,
    path: p.pathKeys.map(k => labelMap[k]),
    pathKeys: p.pathKeys,
    totalDistanceKm: p.totalDistanceKm
  }));
}

document.addEventListener('DOMContentLoaded', () => {
  const svg = d3.select('#diagram');
  const width = +svg.attr('width');
  const height = +svg.attr('height');

  let simulationInterval;

  const state = {
    gridSize: 50,
    speed: 1.0,
    cells: [],
  };

  /**
   * Initialize the grid and cells.
   */
  function initializeGrid(gridSize) {
    state.cells = [];
    const cellSize = Math.min(width, height) / gridSize;

    for (let y = 0; y < gridSize; y++) {
      for (let x = 0; x < gridSize; x++) {
        state.cells.push({ x, y, alive: Math.random() > 0.7 });
      }
    }

    drawCells(cellSize);
  }

  /**
   * Draw the cells onto the SVG container.
   * @param {number} cellSize - The size of each cell.
   */
  function drawCells(cellSize) {
    const cells = svg.selectAll('rect').data(state.cells, d => `${d.x}-${d.y}`);

    // Update existing cells
    cells
      .attr('x', (d) => d.x * cellSize)
      .attr('y', (d) => d.y * cellSize)
      .attr('width', cellSize - 1)
      .attr('height', cellSize - 1)
      .attr('fill', (d) => (d.alive ? '#1f7a8c' : '#1b263b'))
      .attr('stroke', '#ffffff')
      .attr('stroke-width', 0.5);

    // Add new cells
    cells
      .enter()
      .append('rect')
      .attr('x', (d) => d.x * cellSize)
      .attr('y', (d) => d.y * cellSize)
      .attr('width', cellSize - 1)
      .attr('height', cellSize - 1)
      .attr('fill', (d) => (d.alive ? '#1f7a8c' : '#1b263b'))
      .attr('stroke', '#ffffff')
      .attr('stroke-width', 0.5);

    // Remove old cells
    cells.exit().remove();
  }

  /**
   * Calculate the next generation of cells based on the rules of Conway's Game of Life.
   */
  function calculateNextGeneration() {
    const gridSize = state.gridSize;
    const neighbors = [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1],          [0, 1],
      [1, -1], [1, 0], [1, 1],
    ];

    const newCells = state.cells.map((cell) => {
      const aliveNeighbors = neighbors.reduce((count, [dx, dy]) => {
        const nx = cell.x + dx;
        const ny = cell.y + dy;
        if (nx >= 0 && nx < gridSize && ny >= 0 && ny < gridSize) {
          const neighbor = state.cells.find((c) => c.x === nx && c.y === ny);
          if (neighbor && neighbor.alive) count += 1;
        }
        return count;
      }, 0);

      const isAlive = cell.alive
        ? aliveNeighbors === 2 || aliveNeighbors === 3
        : aliveNeighbors === 3;

      return { ...cell, alive: isAlive };
    });

    state.cells = newCells;
  }

  /**
   * Runs the simulation by repeatedly calculating the next generation
   * and updating the diagram.
   */
  function runSimulation() {
    stopSimulation(); // Ensure no duplicate intervals are running
    simulationInterval = setInterval(() => {
      calculateNextGeneration();
      drawCells(Math.min(width, height) / state.gridSize);
    }, 1000 / state.speed);
  }

  /**
   * Stop the simulation.
   */
  function stopSimulation() {
    if (simulationInterval) {
      clearInterval(simulationInterval);
      simulationInterval = null;
    }
  }

  /**
   * Update the diagram when the grid size or other parameters are changed.
   */
  function updateDiagram(newState) {
    stopSimulation();
    state.gridSize = newState.gridSize;
    state.speed = newState.speed;
    initializeGrid(state.gridSize);
  }

  // Exporting functions to the global scope for external access
  window.initializeDiagram = (newState) => {
    state.gridSize = newState.gridSize;
    state.speed = newState.speed;
    initializeGrid(state.gridSize);
  };

  window.updateDiagram = updateDiagram;

  window.runSimulation = runSimulation;
  window.stopSimulation = stopSimulation;

  // Initialize the grid on startup
  initializeGrid(state.gridSize);
});
import React, { useEffect, useRef } from 'react';

const places = {
  library: { x: 100, y: 100 },
  canteen: { x: 200, y: 150 },
  auditorium: { x: 300, y: 200 },
  office: { x: 400, y: 250 }
};

const CampusMap = ({ highlightedPlace }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ddd';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    Object.keys(places).forEach(place => {
      const coords = places[place];
      ctx.fillStyle = place === highlightedPlace ? 'red' : 'blue';
      ctx.beginPath();
      ctx.arc(coords.x, coords.y, 10, 0, 2 * Math.PI);
      ctx.fill();
      ctx.fillStyle = '#000';
      ctx.font = '12px sans-serif';
      ctx.fillText(place, coords.x + 12, coords.y + 4);
    });
  }, [highlightedPlace]);

  return (
    <div style={styles.mapBox}>
      <p>Campus Map</p>
      <canvas ref={canvasRef} width={500} height={300} />
    </div>
  );
};

const styles = {
  mapBox: {
    marginTop: '1.5rem',
    padding: '1rem',
    background: '#f9fafb',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    textAlign: 'center',
    minHeight: '300px',
    color: '#475569'
  }
};

export default CampusMap;

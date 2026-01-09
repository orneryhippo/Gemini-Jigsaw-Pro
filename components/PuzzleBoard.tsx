
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Piece } from '../types';

interface PuzzleBoardProps {
  image: string;
  gridSize: number;
  onSolve: () => void;
}

export const PuzzleBoard: React.FC<PuzzleBoardProps> = ({ image, gridSize, onSolve }) => {
  const [pieces, setPieces] = useState<Piece[]>([]);
  const [draggingPieceId, setDraggingPieceId] = useState<number | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

  const BOARD_PADDING = 100;

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setContainerSize({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight
        });
      }
    };
    window.addEventListener('resize', updateSize);
    updateSize();
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  useEffect(() => {
    if (containerSize.width === 0) return;

    const pieceSize = (containerSize.width - BOARD_PADDING * 2) / gridSize;
    const startX = BOARD_PADDING;
    const startY = (containerSize.height - (gridSize * pieceSize)) / 2;

    const initialPieces: Piece[] = [];
    for (let row = 0; row < gridSize; row++) {
      for (let col = 0; col < gridSize; col++) {
        const targetX = startX + col * pieceSize;
        const targetY = startY + row * pieceSize;
        
        // Random scatter
        const randomX = Math.random() * (containerSize.width - pieceSize);
        const randomY = Math.random() * (containerSize.height - pieceSize);

        initialPieces.push({
          id: row * gridSize + col,
          row,
          col,
          x: randomX,
          y: randomY,
          targetX,
          targetY,
          isCorrect: false,
          zIndex: 10
        });
      }
    }
    setPieces(initialPieces);
  }, [image, gridSize, containerSize]);

  const checkCompletion = useCallback((currentPieces: Piece[]) => {
    if (currentPieces.length > 0 && currentPieces.every(p => p.isCorrect)) {
      onSolve();
    }
  }, [onSolve]);

  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent, id: number) => {
    const piece = pieces.find(p => p.id === id);
    if (!piece || piece.isCorrect) return;

    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    setDraggingPieceId(id);
    setOffset({
      x: clientX - piece.x,
      y: clientY - piece.y
    });

    setPieces(prev => prev.map(p => 
      p.id === id ? { ...p, zIndex: Math.max(...prev.map(p => p.zIndex)) + 1 } : p
    ));
  };

  const handleMouseMove = useCallback((e: MouseEvent | TouchEvent) => {
    if (draggingPieceId === null) return;

    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    setPieces(prev => prev.map(p => {
      if (p.id === draggingPieceId) {
        return { ...p, x: clientX - offset.x, y: clientY - offset.y };
      }
      return p;
    }));
  }, [draggingPieceId, offset]);

  const handleMouseUp = useCallback(() => {
    if (draggingPieceId === null) return;

    const SNAP_THRESHOLD = 30;

    setPieces(prev => {
      const nextPieces = prev.map(p => {
        if (p.id === draggingPieceId) {
          const dist = Math.sqrt(Math.pow(p.x - p.targetX, 2) + Math.pow(p.y - p.targetY, 2));
          if (dist < SNAP_THRESHOLD) {
            return { ...p, x: p.targetX, y: p.targetY, isCorrect: true, zIndex: 1 };
          }
        }
        return p;
      });
      checkCompletion(nextPieces);
      return nextPieces;
    });

    setDraggingPieceId(null);
  }, [draggingPieceId, checkCompletion]);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchmove', handleMouseMove);
    window.addEventListener('touchend', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleMouseMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  if (!image) return null;

  const pieceWidth = (containerSize.width - BOARD_PADDING * 2) / gridSize;

  return (
    <div ref={containerRef} className="relative w-full h-full overflow-hidden bg-slate-900/50 rounded-xl border border-white/10">
      {/* Target Guide Area */}
      <div 
        className="absolute border-2 border-dashed border-white/5 pointer-events-none"
        style={{
          width: pieceWidth * gridSize,
          height: pieceWidth * gridSize,
          left: BOARD_PADDING,
          top: (containerSize.height - (gridSize * pieceWidth)) / 2,
        }}
      />

      {pieces.map(piece => (
        <div
          key={piece.id}
          onMouseDown={(e) => handleMouseDown(e, piece.id)}
          onTouchStart={(e) => handleMouseDown(e, piece.id)}
          className={`puzzle-piece absolute select-none ${piece.isCorrect ? 'pointer-events-none' : 'active:scale-105'}`}
          style={{
            width: pieceWidth,
            height: pieceWidth,
            left: piece.x,
            top: piece.y,
            zIndex: piece.zIndex,
            backgroundImage: `url(${image})`,
            backgroundSize: `${pieceWidth * gridSize}px ${pieceWidth * gridSize}px`,
            backgroundPosition: `-${piece.col * pieceWidth}px -${piece.row * pieceWidth}px`,
            borderRadius: '4px',
            boxShadow: piece.isCorrect ? 'none' : '0 10px 15px -3px rgba(0, 0, 0, 0.4)',
            border: piece.isCorrect ? 'none' : '1px solid rgba(255,255,255,0.1)'
          }}
        />
      ))}
    </div>
  );
};

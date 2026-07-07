import { useCallback, useMemo, useRef, useState } from "react";

const MIN_COL_W = 60;
const MIN_ROW_H = 32;
const HANDLE = 6;

const HEADERS = ["캐릭터", "방향", "프레임 수", "상태"];
const ROWS = [
  ["슬라임", "8방향", "6", "대기"],
  ["기사", "8방향", "8", "이동"],
  ["마법사", "4방향", "4", "공격"],
  ["궁수", "8방향", "6", "대기"],
];

export default function App() {
  const [colWidths, setColWidths] = useState([120, 100, 100, 100]);
  const [rowHeights, setRowHeights] = useState(
    Array(ROWS.length + 1).fill(40)
  );
  const [showHandles, setShowHandles] = useState(true);
  const dragRef = useRef(null);

  const totalWidth = useMemo(
    () => colWidths.reduce((sum, width) => sum + width, 0),
    [colWidths]
  );
  const totalHeight = useMemo(
    () => rowHeights.reduce((sum, height) => sum + height, 0),
    [rowHeights]
  );

  const startDrag = useCallback((event, type, index = 0) => {
    event.preventDefault();

    const isCol = type === "col";
    const isDiag = type === "diag";
    const dragState = {
      type,
      index,
      startX: event.clientX,
      startY: event.clientY,
      startSize: 0,
      startCols: null,
      startRows: null,
    };

    setColWidths((currentWidths) => {
      if (isCol) {
        dragState.startSize = currentWidths[index];
      }
      if (isDiag) {
        dragState.startCols = [...currentWidths];
      }
      return currentWidths;
    });

    setRowHeights((currentHeights) => {
      if (type === "row") {
        dragState.startSize = currentHeights[index];
      }
      if (isDiag) {
        dragState.startRows = [...currentHeights];
      }
      return currentHeights;
    });

    dragRef.current = dragState;

    const onMove = (moveEvent) => {
      const currentDrag = dragRef.current;
      if (!currentDrag) return;

      const dx = moveEvent.clientX - currentDrag.startX;
      const dy = moveEvent.clientY - currentDrag.startY;

      if (currentDrag.type === "col") {
        setColWidths((currentWidths) => {
          const nextWidths = [...currentWidths];
          nextWidths[currentDrag.index] = Math.max(
            MIN_COL_W,
            currentDrag.startSize + dx
          );
          return nextWidths;
        });
      } else if (currentDrag.type === "row") {
        setRowHeights((currentHeights) => {
          const nextHeights = [...currentHeights];
          nextHeights[currentDrag.index] = Math.max(
            MIN_ROW_H,
            currentDrag.startSize + dy
          );
          return nextHeights;
        });
      } else if (currentDrag.type === "diag") {
        const perCol = dx / currentDrag.startCols.length;
        const perRow = dy / currentDrag.startRows.length;

        setColWidths(
          currentDrag.startCols.map((width) =>
            Math.max(MIN_COL_W, width + perCol)
          )
        );
        setRowHeights(
          currentDrag.startRows.map((height) =>
            Math.max(MIN_ROW_H, height + perRow)
          )
        );
      }
    };

    const onUp = () => {
      dragRef.current = null;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    document.body.style.cursor = isCol
      ? "col-resize"
      : isDiag
        ? "nwse-resize"
        : "row-resize";
    document.body.style.userSelect = "none";
  }, []);

  const resizeHandleStyle = (visible) => ({
    background: visible ? "rgba(59, 130, 246, 0.35)" : "transparent",
  });

  return (
    <main className="app-shell">
      <h1>리사이징 가능한 표</h1>
      <p className="description">
        셀 경계는 개별 조절, 오른쪽 아래 모서리는 표 전체 비율 조절
      </p>

      <button
        className="guide-button"
        type="button"
        onClick={() => setShowHandles((visible) => !visible)}
      >
        핸들 가이드 {showHandles ? "숨기기" : "보이기"}
      </button>

      <div
        className="table-frame"
        style={{
          width: totalWidth,
          height: totalHeight,
        }}
      >
        <div
          className="corner-handle"
          onMouseDown={(event) => startDrag(event, "diag")}
          style={{
            background: showHandles
              ? "linear-gradient(135deg, transparent 50%, rgba(59, 130, 246, 0.7) 50%)"
              : "transparent",
          }}
        />

        <table
          style={{
            width: totalWidth,
            height: totalHeight,
          }}
        >
          <colgroup>
            {colWidths.map((width, index) => (
              <col key={index} style={{ width }} />
            ))}
          </colgroup>
          <tbody>
            <tr style={{ height: rowHeights[0] }}>
              {HEADERS.map((header, colIndex) => (
                <th key={header}>
                  {header}
                  <div
                    className="resize-handle col-handle"
                    onMouseDown={(event) => startDrag(event, "col", colIndex)}
                    style={resizeHandleStyle(showHandles)}
                  />
                  <div
                    className="resize-handle row-handle"
                    onMouseDown={(event) => startDrag(event, "row", 0)}
                    style={resizeHandleStyle(showHandles)}
                  />
                </th>
              ))}
            </tr>

            {ROWS.map((row, rowIndex) => (
              <tr key={row.join("-")} style={{ height: rowHeights[rowIndex + 1] }}>
                {row.map((cell, colIndex) => (
                  <td key={`${rowIndex}-${colIndex}`}>
                    {cell}
                    <div
                      className="resize-handle col-handle"
                      onMouseDown={(event) =>
                        startDrag(event, "col", colIndex)
                      }
                      style={resizeHandleStyle(showHandles)}
                    />
                    <div
                      className="resize-handle row-handle"
                      onMouseDown={(event) =>
                        startDrag(event, "row", rowIndex + 1)
                      }
                      style={resizeHandleStyle(showHandles)}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="size-readout">
        전체 크기: {Math.round(totalWidth)}px x {Math.round(totalHeight)}px
      </div>
    </main>
  );
}

export { HANDLE };

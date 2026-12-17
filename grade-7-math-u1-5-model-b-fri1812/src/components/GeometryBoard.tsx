import { useMemo, useRef, useState } from "react";
import { ArrowDownLeft, Axis3D, CircleDot, Eraser, Minus, Undo2 } from "lucide-react";
import geometryScenes from "../content/geometry-scenes.json";
import type { DiagramConfig, DrawingElement, ExamPart } from "../lib/exam-types";
import { MathText, renderTexToHtml } from "./MathText";

type XY = [number, number];

interface SceneDefinition {
  viewBox: number[];
  lines?: { id: string; start: XY; end: XY; label: string; labelAt: XY }[];
  transversal?: { start: XY; end: XY };
  intersections?: Record<string, XY>;
  givenAngle?: { at: string; zone: string; value: string };
  parallelMarks?: string[];
  points?: Record<string, XY>;
  order?: string[];
  diagonals?: [string, string][];
  center?: XY;
  axes?: { kind: string; start: XY; end: XY }[];
  base?: string[];
}

const SCENES = geometryScenes as unknown as Record<string, SceneDefinition>;

interface GeometryBoardProps {
  config: DiagramConfig;
  value?: DrawingElement[];
  onChange?: (elements: DrawingElement[]) => void;
  readOnly?: boolean;
  showExpected?: boolean;
  questionPart?: ExamPart;
  caption?: string;
}

function distance(a: XY, b: XY) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

function coordinatePosition(coordinate: [number, number]): XY {
  const scene = SCENES.coordinate;
  const origin = scene.viewBox ? [240, 160] : [240, 160];
  return [origin[0] + coordinate[0] * 24, origin[1] - coordinate[1] * 24];
}

function SvgMathLabel({
  tex,
  x,
  y,
  width = 48,
  height = 28,
  className = "",
}: {
  tex: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  className?: string;
}) {
  const html = renderTexToHtml(tex);
  return (
    <foreignObject
      x={x - width / 2}
      y={y - height / 2}
      width={width}
      height={height}
      className="svg-label-foreign"
      pointerEvents="none"
    >
      <div
        dir="ltr"
        className={`svg-math-label ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </foreignObject>
  );
}

function ParallelMarker({ start, end, color = "#65538c" }: { start: XY; end: XY; color?: string }) {
  const x = (start[0] + end[0]) / 2;
  const y = (start[1] + end[1]) / 2;
  const angle = Math.atan2(end[1] - start[1], end[0] - start[0]) * 180 / Math.PI;
  return (
    <path
      d="M -5 -6 L 3 0 L -5 6"
      transform={`translate(${x} ${y}) rotate(${angle})`}
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      pointerEvents="none"
    />
  );
}

function angleArc(center: XY, zone: string, radius = 22) {
  const [shape, direction] = zone.split(":");
  const angles: Record<string, [number, number]> = shape === "A" || shape === "B"
    ? { ne: [0, -120], nw: [-120, -180], sw: [60, 180], se: [0, 60] }
    : { ne: [-90, 0], nw: [-180, -90], sw: [90, 180], se: [0, 90] };
  const [startAngle, endAngle] = angles[direction] ?? [0, 70];
  const pointAt = (angle: number): XY => [
    center[0] + radius * Math.cos(angle * Math.PI / 180),
    center[1] + radius * Math.sin(angle * Math.PI / 180),
  ];
  const start = pointAt(startAngle);
  const end = pointAt(endAngle);
  const delta = Math.abs(endAngle - startAngle);
  const sweep = endAngle < startAngle ? 0 : 1;
  return `M ${start[0]} ${start[1]} A ${radius} ${radius} 0 ${delta > 180 ? 1 : 0} ${sweep} ${end[0]} ${end[1]}`;
}

function pointLabelOffset(label: string): XY {
  if (label === "A" || label === "D") return [-13, -13];
  if (label === "B" || label === "C") return [13, -13];
  return [11, -11];
}

function BaseScene({ config }: { config: DiagramConfig }) {
  const scene = SCENES[config.scene];

  if (config.scene === "transversal") {
    const upper = scene.lines?.[0];
    const lower = scene.lines?.[1];
    const crossing = scene.transversal;
    const points = scene.intersections ?? {};
    if (!upper || !lower || !crossing) return null;
    const a = points.A ?? [0, 0];
    const b = points.B ?? [0, 0];
    return (
      <g>
        <line className="base-line" x1={upper.start[0]} y1={upper.start[1]} x2={upper.end[0]} y2={upper.end[1]} />
        <line className="base-line" x1={lower.start[0]} y1={lower.start[1]} x2={lower.end[0]} y2={lower.end[1]} />
        <line className="transversal-line" x1={crossing.start[0]} y1={crossing.start[1]} x2={crossing.end[0]} y2={crossing.end[1]} />
        <ParallelMarker start={upper.start} end={upper.end} />
        <ParallelMarker start={lower.start} end={lower.end} />
        <SvgMathLabel tex={upper.label} x={upper.labelAt[0]} y={upper.labelAt[1]} />
        <SvgMathLabel tex={lower.label} x={lower.labelAt[0]} y={lower.labelAt[1]} />
        <circle className="scene-point" cx={a[0]} cy={a[1]} r="4" />
        <circle className="scene-point" cx={b[0]} cy={b[1]} r="4" />
        <SvgMathLabel tex="A" x={a[0] - 15} y={a[1] + 17} width={24} />
        <SvgMathLabel tex="B" x={b[0] + 15} y={b[1] - 17} width={24} />
        {scene.givenAngle && (
          <>
            <path className="given-angle-arc" d={angleArc(a, "A:ne", 28)} />
            <SvgMathLabel tex={scene.givenAngle.value} x={a[0] + 36} y={a[1] - 34} width={62} height={30} />
          </>
        )}
      </g>
    );
  }

  if (config.scene === "parallelogram" || config.scene === "area" || config.scene === "rectangle") {
    const points = scene.points ?? {};
    const order = scene.order ?? [];
    const polygonPoints = order.map((name) => points[name]?.join(",")).filter(Boolean).join(" ");
    return (
      <g>
        <polygon className="base-polygon" points={polygonPoints} />
        {config.scene === "parallelogram" && scene.diagonals?.map(([from, to]) => (
          <line
            className="diagonal-line"
            key={`${from}-${to}`}
            x1={points[from][0]}
            y1={points[from][1]}
            x2={points[to][0]}
            y2={points[to][1]}
          />
        ))}
        {config.scene === "parallelogram" && (
          <>
            <ParallelMarker start={points.A} end={points.B} />
            <ParallelMarker start={points.D} end={points.C} />
            <ParallelMarker start={points.A} end={points.D} />
            <ParallelMarker start={points.B} end={points.C} />
          </>
        )}
        {order.map((name) => {
          const point = points[name];
          const offset = pointLabelOffset(name);
          return (
            <g key={name}>
              <circle className="scene-point" cx={point[0]} cy={point[1]} r="4" />
              <SvgMathLabel tex={name} x={point[0] + offset[0]} y={point[1] + offset[1]} width={24} />
            </g>
          );
        })}
      </g>
    );
  }

  if (config.scene === "coordinate") {
    const coordinateScene = SCENES.coordinate;
    const origin: XY = [240, 160];
    const unit = 24;
    const xRange = [-8, 8];
    const yRange = [-6, 6];
    const xTicks = Array.from({ length: xRange[1] - xRange[0] + 1 }, (_, index) => index + xRange[0]);
    const yTicks = Array.from({ length: yRange[1] - yRange[0] + 1 }, (_, index) => index + yRange[0]);
    const pointPosition = (coordinate: [number, number]) => coordinatePosition(coordinate);
    return (
      <g>
        <defs>
          <marker id="axis-arrow" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
            <path d="M 0 0 L 7 3.5 L 0 7 z" fill="#5c5570" />
          </marker>
        </defs>
        {xTicks.map((tick) => {
          const x = origin[0] + tick * unit;
          return <line key={`gx-${tick}`} className="grid-line" x1={x} y1="16" x2={x} y2="304" />;
        })}
        {yTicks.map((tick) => {
          const y = origin[1] - tick * unit;
          return <line key={`gy-${tick}`} className="grid-line" x1="48" y1={y} x2="432" y2={y} />;
        })}
        <line className="axis-line" x1="35" y1={origin[1]} x2="445" y2={origin[1]} markerEnd="url(#axis-arrow)" />
        <line className="axis-line" x1={origin[0]} y1="300" x2={origin[0]} y2="20" markerEnd="url(#axis-arrow)" />
        {xTicks.filter((tick) => tick !== 0).map((tick) => (
          <g key={`xt-${tick}`}>
            <line className="axis-tick" x1={origin[0] + tick * unit} y1={origin[1] - 4} x2={origin[0] + tick * unit} y2={origin[1] + 4} />
            <SvgMathLabel tex={String(tick)} x={origin[0] + tick * unit} y={origin[1] + 16} width={28} height={22} className="grid-label" />
          </g>
        ))}
        {yTicks.filter((tick) => tick !== 0).map((tick) => (
          <g key={`yt-${tick}`}>
            <line className="axis-tick" x1={origin[0] - 4} y1={origin[1] - tick * unit} x2={origin[0] + 4} y2={origin[1] - tick * unit} />
            <SvgMathLabel tex={String(tick)} x={origin[0] - 15} y={origin[1] - tick * unit} width={26} height={22} className="grid-label" />
          </g>
        ))}
        <SvgMathLabel tex="O" x={origin[0] + 12} y={origin[1] + 14} width={24} />
        <SvgMathLabel tex="x" x={449} y={origin[1] - 12} width={24} />
        <SvgMathLabel tex="y" x={origin[0] + 14} y={20} width={24} />
        {config.givenPoints?.map(({ label, coordinate }) => {
          const position = pointPosition(coordinate);
          const offset = pointLabelOffset(label);
          return (
            <g key={`${label}-${coordinate.join(",")}`}>
              <circle className="scene-point" cx={position[0]} cy={position[1]} r="4" />
              {label !== "O" && (
                <SvgMathLabel tex={label} x={position[0] + offset[0]} y={position[1] + offset[1]} width={34} />
              )}
            </g>
          );
        })}
        <title>معلم متعامد بإحداثيات الفاصلة ثم الترتيب</title>
        <desc>{coordinateScene.viewBox ? "شبكة إحداثية دقيقة بخطوة واحدة" : "شبكة إحداثية"}</desc>
      </g>
    );
  }

  return null;
}

function coordinateToBoard(event: React.MouseEvent<SVGSVGElement>, viewBox: number[]): XY {
  const rect = event.currentTarget.getBoundingClientRect();
  return [
    (event.clientX - rect.left) / rect.width * viewBox[2] + viewBox[0],
    (event.clientY - rect.top) / rect.height * viewBox[3] + viewBox[1],
  ];
}

function snapPoint(sceneName: string, point: XY, tool: string): XY {
  if (sceneName === "coordinate" && tool === "point") {
    const origin: XY = [240, 160];
    const unit = 24;
    const snapped: XY = [
      origin[0] + Math.round((point[0] - origin[0]) / unit) * unit,
      origin[1] + Math.round((point[1] - origin[1]) / unit) * unit,
    ];
    return distance(point, snapped) <= 9 ? snapped : point;
  }

  if (sceneName === "parallelogram" && tool === "center") {
    const center = SCENES.parallelogram.center;
    if (center && distance(point, center) <= 18) return center;
  }

  if (sceneName === "area" && tool === "height") {
    const points = SCENES.area.points ?? {};
    const d = points.D;
    if (d && distance(point, d) <= 20) return d;
    const baseStart = points.A;
    const baseEnd = points.B;
    if (baseStart && baseEnd) {
      const y = baseStart[1];
      if (Math.abs(point[1] - y) <= 18 && point[0] >= baseStart[0] && point[0] <= baseEnd[0]) return [point[0], y];
    }
  }

  if (sceneName === "rectangle" && tool === "line") {
    const center = SCENES.rectangle.center;
    if (center) {
      const horizontal = [point[0], center[1]] as XY;
      const vertical = [center[0], point[1]] as XY;
      if (distance(point, horizontal) <= 9) return horizontal;
      if (distance(point, vertical) <= 9) return vertical;
    }
  }
  return point;
}

function expectedElements(config: DiagramConfig): DrawingElement[] {
  const scene = SCENES[config.scene];
  return config.expectedElements.flatMap((item, index) => {
    if (item.kind === "angle" && item.zone) return [{ kind: "angle", zone: item.zone } as DrawingElement];
    if (item.kind === "center" && scene.center) {
      return [{ kind: "center", x: scene.center[0], y: scene.center[1], label: item.label } as DrawingElement];
    }
    if (item.kind === "point" && item.coordinate) {
      const [x, y] = coordinatePosition(item.coordinate);
      return [{ kind: "point", x, y, label: item.label } as DrawingElement];
    }
    if (item.kind === "segment" && item.from && item.to && scene.points) {
      const from = scene.points[item.from];
      const to = scene.points[item.to];
      return [{ kind: "segment", x1: from[0], y1: from[1], x2: to[0], y2: to[1] } as DrawingElement];
    }
    if (item.kind === "line" && item.axis) {
      const axis = scene.axes?.find((entry) => entry.kind === item.axis);
      if (axis) return [{ kind: "line", x1: axis.start[0], y1: axis.start[1], x2: axis.end[0], y2: axis.end[1], axis: item.axis } as DrawingElement];
    }
    return index < 0 ? [] : [];
  });
}

function AngleMarks({ elements, config, expected = false }: { elements: DrawingElement[]; config: DiagramConfig; expected?: boolean }) {
  if (config.scene !== "transversal") return null;
  const intersections = SCENES.transversal.intersections ?? {};
  return <g className={expected ? "expected-drawing" : "student-drawing"}>
    {elements.filter((element) => element.kind === "angle" && element.zone).map((element, index) => {
      const [name] = (element.zone ?? "").split(":");
      const center = intersections[name];
      if (!center) return null;
      return <path className="draw-angle-mark" key={`${element.zone}-${index}`} d={angleArc(center, element.zone ?? "", 22 + (index % 2) * 5)} />;
    })}
  </g>;
}

function DrawnElements({ elements, config, expected = false }: { elements: DrawingElement[]; config: DiagramConfig; expected?: boolean }) {
  const scene = SCENES[config.scene];
  return (
    <g className={expected ? "expected-drawing" : "student-drawing"}>
      {elements.map((element, index) => {
        if (element.kind === "angle") return null;
        if (element.kind === "point" || element.kind === "center") {
          const x = element.x ?? 0;
          const y = element.y ?? 0;
          const label = element.label ?? "";
          return (
            <g key={`mark-${index}`}>
              {element.kind === "center" ? (
                <>
                  <circle className="draw-center-ring" cx={x} cy={y} r="8" />
                  <path className="draw-center-cross" d={`M ${x - 5} ${y} L ${x + 5} ${y} M ${x} ${y - 5} L ${x} ${y + 5}`} />
                </>
              ) : (
                <circle className="draw-point" cx={x} cy={y} r="5" />
              )}
              {label && <SvgMathLabel tex={label} x={x + 16} y={y - 15} width={38} className="draw-label" />}
            </g>
          );
        }

        if (element.kind === "segment") {
          const x1 = element.x1 ?? 0;
          const y1 = element.y1 ?? 0;
          const x2 = element.x2 ?? 0;
          const y2 = element.y2 ?? 0;
          const scenePoints = scene.points ?? {};
          const base = scene.base ?? [];
          const a = base.length ? scenePoints[base[0]] : undefined;
          const b = base.length ? scenePoints[base[1]] : undefined;
          const isPerpendicular = Boolean(a && b && Math.abs((x2 - x1) * (b[0] - a[0]) + (y2 - y1) * (b[1] - a[1])) < 110);
          const foot = Math.abs(y1 - (a?.[1] ?? y1)) < Math.abs(y2 - (a?.[1] ?? y2)) ? [x1, y1] : [x2, y2];
          return (
            <g key={`seg-${index}`}>
              <line className="draw-segment" x1={x1} y1={y1} x2={x2} y2={y2} />
              {isPerpendicular && a && (
                <path className="right-angle-mark" d={`M ${foot[0]} ${foot[1] - 9} L ${foot[0] + 9} ${foot[1] - 9} L ${foot[0] + 9} ${foot[1]}`} />
              )}
            </g>
          );
        }

        return (
          <line
            key={`line-${index}`}
            className="draw-line"
            x1={element.x1 ?? 0}
            y1={element.y1 ?? 0}
            x2={element.x2 ?? 0}
            y2={element.y2 ?? 0}
          />
        );
      })}
    </g>
  );
}

export function GeometryBoard({
  config,
  value = [],
  onChange,
  readOnly = false,
  showExpected = false,
  caption,
}: GeometryBoardProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [activeTool, setActiveTool] = useState(config.tools[0]?.id ?? "");
  const [pendingPoint, setPendingPoint] = useState<XY | null>(null);
  const [status, setStatus] = useState("اختاري أداة الرسم ثم استخدميها على الشكل.");
  const scene = SCENES[config.scene];
  const expected = useMemo(() => expectedElements(config), [config]);
  const renderedElements = showExpected ? expected : value;

  const append = (element: DrawingElement) => onChange?.([...(value ?? []), element]);

  const pickAngle = (point: XY) => {
    const intersections = SCENES.transversal.intersections ?? {};
    const choices = Object.entries(intersections).flatMap(([name, center]) =>
      ["nw", "ne", "sw", "se"].map((zone) => {
        const dx = zone.includes("w") ? -26 : 26;
        const dy = zone.includes("n") ? -26 : 26;
        return { key: `${name}:${zone}`, point: [center[0] + dx, center[1] + dy] as XY };
      }),
    );
    const closest = choices
      .map((choice) => ({ ...choice, distance: distance(point, choice.point) }))
      .sort((left, right) => left.distance - right.distance)[0];
    return closest && closest.distance <= 45 ? closest.key : undefined;
  };

  const handleBoardClick = (event: React.MouseEvent<SVGSVGElement>) => {
    if (readOnly || !onChange || !activeTool) return;
    const raw = coordinateToBoard(event, scene.viewBox);
    const point = snapPoint(config.scene, raw, activeTool);

    if (activeTool === "point") {
      const existing = (value ?? []).filter((element) => element.kind !== "point");
      onChange([...existing, { kind: "point", x: point[0], y: point[1], label: config.pointLabel ?? "P" }]);
      setStatus("أضيفت النقطة إلى الرسم.");
      return;
    }

    if (activeTool === "center") {
      const existing = (value ?? []).filter((element) => element.kind !== "center");
      onChange([...existing, { kind: "center", x: point[0], y: point[1], label: "M" }]);
      setStatus("حُدد موضع النقطة على الرسم.");
      return;
    }

    if (activeTool === "angle") {
      const zone = pickAngle(point);
      if (!zone) {
        setStatus("انقري داخل إحدى الزوايا المرسومة.");
        return;
      }
      const current = value ?? [];
      const already = current.some((element) => element.kind === "angle" && element.zone === zone);
      onChange(already
        ? current.filter((element) => !(element.kind === "angle" && element.zone === zone))
        : [...current, { kind: "angle", zone }]);
      setStatus(already ? "أزيلت العلامة من الزاوية." : "أضيفت علامة الزاوية.");
      return;
    }

    if (activeTool === "height" || activeTool === "line") {
      if (!pendingPoint) {
        setPendingPoint(point);
        setStatus("اختاري النقطة الثانية لإكمال الرسم.");
        return;
      }
      const kind = activeTool === "height" ? "segment" : "line";
      append({ kind, x1: pendingPoint[0], y1: pendingPoint[1], x2: point[0], y2: point[1] });
      setPendingPoint(null);
      setStatus(activeTool === "height" ? "أضيفت القطعة إلى الشكل." : "أضيف المستقيم إلى الشكل.");
    }
  };

  const undo = () => {
    const current = value ?? [];
    if (!current.length) return;
    onChange?.(current.slice(0, -1));
    setPendingPoint(null);
    setStatus("أزيل آخر عنصر مرسوم.");
  };

  const clear = () => {
    onChange?.([]);
    setPendingPoint(null);
    setStatus("أزيلت العناصر التي أضفتها.");
  };

  const pendingCursor = pendingPoint ? (
    <circle className="pending-drawing-point" cx={pendingPoint[0]} cy={pendingPoint[1]} r="7" />
  ) : null;

  return (
    <div className={`geometry-workspace ${readOnly ? "read-only" : ""}`}>
      {!readOnly && (
        <div className="geometry-tools" aria-label="أدوات الرسم المتاحة لهذا الفرع">
          {config.tools.map((tool) => {
            const Icon = tool.id === "point" ? CircleDot : tool.id === "center" ? Axis3D : tool.id === "angle" ? ArrowDownLeft : Minus;
            return (
              <button
                type="button"
                key={tool.id}
                className={`geometry-tool ${activeTool === tool.id ? "is-active" : ""}`}
                aria-pressed={activeTool === tool.id}
                onClick={() => { setActiveTool(tool.id); setPendingPoint(null); }}
              >
                <Icon size={16} />
                <span><MathText>{tool.label}</MathText></span>
              </button>
            );
          })}
          <div className="geometry-tool-actions">
            <button type="button" className="icon-button quiet" aria-label="تراجع عن آخر عنصر" title="تراجع" onClick={undo} disabled={!value.length}>
              <Undo2 size={16} />
            </button>
            <button type="button" className="icon-button quiet destructive" aria-label="مسح الرسم المضاف" title="مسح الرسم" onClick={clear} disabled={!value.length}>
              <Eraser size={16} />
            </button>
          </div>
        </div>
      )}
      <p className="geometry-instruction">
        {readOnly ? (caption ?? (showExpected ? "الرسم المتوقع وفق علاقات السؤال." : "الرسم الذي أضافته الطالبة.")) : <MathText>{config.instruction}</MathText>}
      </p>
      <div className="geometry-canvas-wrap">
        <svg
          ref={svgRef}
          className={`geometry-canvas ${readOnly ? "" : "is-editable"}`}
          viewBox={scene.viewBox.join(" ")}
          role="img"
          aria-label={config.scene === "coordinate" ? "معلم إحداثي تفاعلي" : "رسم هندسي تفاعلي"}
          onClick={handleBoardClick}
        >
          <rect className="canvas-paper" x={0} y={0} width={scene.viewBox[2]} height={scene.viewBox[3]} />
          <BaseScene config={config} />
          <AngleMarks elements={renderedElements} config={config} expected={showExpected} />
          <DrawnElements elements={renderedElements} config={config} expected={showExpected} />
          {pendingCursor}
        </svg>
      </div>
      {!readOnly && (
        <div className="geometry-status" aria-live="polite">
          <span className="geometry-status-dot" />
          <span>{status}</span>
        </div>
      )}
    </div>
  );
}
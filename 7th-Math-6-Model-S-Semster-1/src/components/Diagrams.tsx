import { useState } from "react";
import type { Attempt } from "../types";

export function Diagram({
  diagramKey,
  a,
  set,
  editableCoords = false,
}: {
  diagramKey?: string;
  a?: Attempt;
  set?: (p: Attempt["points"]) => void;
  editableCoords?: boolean;
}) {
  const [point, choose] = useState("A");
  if (!diagramKey) return null;

  // Interactive Coordinate Grid for Model E Problem 1
  if (diagramKey === "prob1-E-grid") {
    const pts = a?.points || {};
    const edit = Boolean(set && editableCoords);
    const xy = (p: number[]) => [32 + p[0] * 36, 240 - p[1] * 36];
    return (
      <div>
        {edit && (
          <div className="row" style={{ marginBottom: 8 }}>
            <span>اختر نقطة ثم موضعها:</span>
            {"ABCDI".split("").map((k) => (
              <button
                type="button"
                className={point === k ? "selected" : ""}
                key={k}
                onClick={() => choose(k)}
              >
                {k}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                const p = { ...pts };
                delete p[point];
                set?.(p);
              }}
            >
              مسح
            </button>
          </div>
        )}
        <svg
          className="diagram"
          direction="ltr"
          viewBox="0 0 354 272"
          style={{ cursor: edit ? "crosshair" : "default" }}
          onClick={(e) => {
            if (!edit || !set) return;
            const b = e.currentTarget.getBoundingClientRect();
            const x = Math.round(
              (((e.clientX - b.left) * 354) / b.width - 32) / 36,
            );
            const y = Math.round(
              (240 - ((e.clientY - b.top) * 272) / b.height) / 36,
            );
            if (x >= 0 && x <= 8 && y >= 0 && y <= 6) {
              set({ ...pts, [point]: [x, y] });
              choose("ABCDI"["ABCDI".indexOf(point) + 1] || "I");
            }
          }}
        >
          {Array.from({ length: 8 }, (_, j) => (
            <g key={j}>
              <path
                stroke="#d6dfec"
                d={
                  `M${68 + 36 * j} 24V240` +
                  (j < 6 ? ` M32 ${204 - 36 * j}H320` : "")
                }
              />
              <text x={64 + j * 36} y={260} fill="#445675" fontSize="13">
                {j + 1}
              </text>
              {j < 6 && (
                <text x={12} y={209 - j * 36} fill="#445675" fontSize="13">
                  {j + 1}
                </text>
              )}
            </g>
          ))}
          <path
            d="M32 10V240H336 M330 236L336 240L330 244 M28 16L32 10L36 16"
            fill="none"
            stroke="#1b2b4a"
            strokeWidth="2"
          />
          <text x={15} y={255} fill="#1b2b4a" fontWeight="bold">
            O
          </text>
          <text x={16} y={12} fill="#1b2b4a" fontWeight="bold">
            y
          </text>
          <text x={342} y={250} fill="#1b2b4a" fontWeight="bold">
            x
          </text>
          {["AB", "BC", "CD", "DA", "AC", "BD"].map(([u, v], j) =>
            pts[u] && pts[v] && (j < 4 || pts.I) ? (
              <path
                key={j}
                d={`M${xy(pts[u])}L${xy(pts[v])}`}
                stroke="var(--primary)"
                strokeWidth={2.2}
                strokeDasharray={j >= 4 ? "4 3" : ""}
              />
            ) : null,
          )}
          {Object.entries(pts).map(([k, p]) => (
            <g
              key={k}
              transform={`translate(${xy(p)})`}
              fill="var(--primary-hover)"
            >
              <circle r={5.5} />
              <text x={7} y={-7} fontWeight="bold" fontSize="14">
                {k}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  }

  switch (diagramKey) {
    // ================= MODEL A =================
    case "ex2-A":
      return (
        <svg direction="ltr" viewBox="0 0 380 200" className="diagram">
          <line x1="65" y1="55" x2="185" y2="45" stroke="var(--primary)" strokeWidth="3" />
          <line x1="195" y1="155" x2="315" y2="145" stroke="var(--primary)" strokeWidth="1.8" strokeDasharray="5 4" />
          <line x1="65" y1="55" x2="315" y2="145" stroke="#8ea0be" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1="185" y1="45" x2="195" y2="155" stroke="#8ea0be" strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx="65" cy="55" r="4.5" fill="var(--primary-hover)" />
          <circle cx="185" cy="45" r="4.5" fill="var(--primary-hover)" />
          <circle cx="190" cy="100" r="5" fill="#d43f5e" />
          <circle cx="315" cy="145" r="4" fill="#6b7a96" />
          <circle cx="195" cy="155" r="4" fill="#6b7a96" />
          <text x="50" y="45" fontWeight="bold" fill="#1e2d4a">A</text>
          <text x="190" y="37" fontWeight="bold" fill="#1e2d4a">B</text>
          <text x="115" y="38" fontSize="13" fill="var(--heading)">5 cm</text>
          <text x="198" y="104" fontWeight="bold" fill="#d43f5e">M</text>
          <text x="322" y="155" fontWeight="bold" fill="#5e6d87">A'</text>
          <text x="180" y="174" fontWeight="bold" fill="#5e6d87">B'</text>
        </svg>
      );

    case "prob1-A":
      return (
        <svg direction="ltr" viewBox="0 0 400 220" className="diagram">
          <polygon
            points="120,45 340,45 270,175 50,175"
            fill="var(--part-bg)"
            fillOpacity="0.45"
            stroke="var(--primary)"
            strokeWidth="2.8"
          />
          {/* Height AH onto DC */}
          <line x1="120" y1="45" x2="120" y2="175" stroke="#c74337" strokeWidth="2" strokeDasharray="5 3" />
          <rect x="120" y="163" width="12" height="12" fill="none" stroke="#c74337" strokeWidth="1.6" />
          {/* Height AK onto BC */}
          <line x1="120" y1="45" x2="305" y2="110" stroke="#2c6f9e" strokeWidth="2" strokeDasharray="5 3" />
          <path d="M294 106 L298 95 L309 99" fill="none" stroke="#2c6f9e" strokeWidth="1.5" />
          {/* Angle arcs */}
          <path d="M138 45 A18 18 0 0 1 111 61" fill="none" stroke="#c74337" strokeWidth="1.8" />
          <path d="M68 175 A18 18 0 0 0 58 159" fill="none" stroke="#2c6f9e" strokeWidth="1.8" />
          <text x="108" y="35" fontWeight="bold" fill="#1e2d4a">A</text>
          <text x="345" y="45" fontWeight="bold" fill="#1e2d4a">B</text>
          <text x="275" y="193" fontWeight="bold" fill="#1e2d4a">C</text>
          <text x="34" y="185" fontWeight="bold" fill="#1e2d4a">D</text>
          <text x="115" y="193" fontWeight="bold" fill="#c74337">H</text>
          <text x="313" y="116" fontWeight="bold" fill="#2c6f9e">K</text>
          <text x="142" y="66" fontSize="13" fill="#c74337">120°</text>
          <text x="71" y="162" fontSize="13" fill="#2c6f9e">60°</text>
          <text x="126" y="120" fontSize="13" fill="#c74337">4 cm</text>
          <text x="220" y="74" fontSize="13" fill="#2c6f9e">6 cm</text>
          <text x="180" y="194" fontSize="13" fill="#1e2d4a">9 cm</text>
        </svg>
      );

    case "prob2-A":
      return (
        <svg direction="ltr" viewBox="0 0 380 210" className="diagram">
          <rect
            x="60"
            y="40"
            width="260"
            height="130"
            fill="var(--part-bg)"
            fillOpacity="0.4"
            stroke="var(--primary)"
            strokeWidth="2.8"
          />
          <line x1="60" y1="40" x2="320" y2="170" stroke="#3c5488" strokeWidth="2" />
          <line x1="320" y1="40" x2="60" y2="170" stroke="#3c5488" strokeWidth="2" />
          <rect x="60" y="40" width="13" height="13" fill="none" stroke="var(--primary)" strokeWidth="1.5" />
          <rect x="307" y="40" width="13" height="13" fill="none" stroke="var(--primary)" strokeWidth="1.5" />
          <path d="M168 94 A24 24 0 0 1 212 94" fill="none" stroke="#c74337" strokeWidth="2" />
          <circle cx="190" cy="105" r="4.5" fill="#c74337" />
          <text x="42" y="38" fontWeight="bold" fill="#1e2d4a">E</text>
          <text x="326" y="38" fontWeight="bold" fill="#1e2d4a">F</text>
          <text x="326" y="182" fontWeight="bold" fill="#1e2d4a">G</text>
          <text x="40" y="182" fontWeight="bold" fill="#1e2d4a">H</text>
          <text x="185" y="128" fontWeight="bold" fill="#c74337">O</text>
          <text x="177" y="83" fontSize="13" fontWeight="bold" fill="#c74337">60°</text>
          <text x="108" y="61" fontSize="13" fill="#3c5488">5 cm</text>
        </svg>
      );

    // ================= MODEL B =================
    case "ex2-B":
      return (
        <svg direction="ltr" viewBox="0 0 380 210" className="diagram">
          <polygon
            points="80,45 80,165 290,165"
            fill="var(--part-bg)"
            fillOpacity="0.5"
            stroke="var(--primary)"
            strokeWidth="2.8"
          />
          <polygon
            points="80,45 290,45 290,165"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="1.6"
            strokeDasharray="5 4"
          />
          <line x1="80" y1="165" x2="290" y2="45" stroke="#8597b6" strokeWidth="1.6" strokeDasharray="4 4" />
          <rect x="80" y="151" width="14" height="14" fill="none" stroke="var(--primary)" strokeWidth="1.8" />
          <circle cx="185" cy="105" r="4.8" fill="#c74337" />
          <text x="64" y="176" fontWeight="bold" fill="#1e2d4a">E</text>
          <text x="65" y="42" fontWeight="bold" fill="#1e2d4a">F</text>
          <text x="296" y="176" fontWeight="bold" fill="#1e2d4a">G</text>
          <text x="295" y="42" fontWeight="bold" fill="#6b7a96">E'</text>
          <text x="188" y="123" fontWeight="bold" fill="#c74337">O</text>
          <text x="175" y="185" fontSize="13" fill="#3c5488">FG = 10 cm</text>
        </svg>
      );

    case "prob1-B":
      return (
        <svg direction="ltr" viewBox="0 0 400 220" className="diagram">
          {/* Parallel lines L1 & L2 */}
          <line x1="30" y1="55" x2="370" y2="55" stroke="#1f497d" strokeWidth="2.6" />
          <line x1="30" y1="165" x2="370" y2="165" stroke="#1f497d" strokeWidth="2.6" />
          {/* Transversals d1 & d2 */}
          <line x1="150" y1="18" x2="75" y2="198" stroke="#a64b2a" strokeWidth="2.5" />
          <line x1="315" y1="18" x2="240" y2="198" stroke="#a64b2a" strokeWidth="2.5" />
          <polygon points="135,55 300,55 254,165 89,165" fill="var(--part-bg)" fillOpacity="0.4" />
          <path d="M153 55 A18 18 0 0 1 128 71" fill="none" stroke="#c74337" strokeWidth="2" />
          <path d="M97 148 A18 18 0 0 1 107 165" fill="none" stroke="#2c6f9e" strokeWidth="2" />
          <circle cx="135" cy="55" r="4" fill="#1e2d4a" />
          <circle cx="300" cy="55" r="4" fill="#1e2d4a" />
          <circle cx="254" cy="165" r="4" fill="#1e2d4a" />
          <circle cx="89" cy="165" r="4" fill="#1e2d4a" />
          <text x="115" y="47" fontWeight="bold" fill="#1e2d4a">A</text>
          <text x="307" y="47" fontWeight="bold" fill="#1e2d4a">B</text>
          <text x="260" y="185" fontWeight="bold" fill="#1e2d4a">C</text>
          <text x="72" y="185" fontWeight="bold" fill="#1e2d4a">D</text>
          <text x="150" y="78" fontSize="13" fontWeight="bold" fill="#c74337">∠1=65°</text>
          <text x="108" y="152" fontSize="13" fontWeight="bold" fill="#2c6f9e">∠2=115°</text>
          <text x="355" y="45" fontSize="13" fill="#1f497d">(L₁)</text>
          <text x="355" y="155" fontSize="13" fill="#1f497d">(L₂)</text>
          <text x="156" y="25" fontSize="13" fill="#a64b2a">(d₁)</text>
          <text x="321" y="25" fontSize="13" fill="#a64b2a">(d₂)</text>
        </svg>
      );

    case "prob2-B":
      return (
        <svg direction="ltr" viewBox="0 0 380 240" className="diagram">
          <circle cx="190" cy="120" r="95" fill="none" stroke="var(--primary)" strokeWidth="2.5" />
          <circle cx="190" cy="120" r="62" fill="var(--part-bg)" fillOpacity="0.25" stroke="#5c76a8" strokeWidth="2" strokeDasharray="5 3" />
          {/* Quadrilateral ABCD */}
          <polygon points="108,73 243,89 272,167 137,151" fill="var(--part-bg)" fillOpacity="0.35" stroke="#2c4875" strokeWidth="2" />
          {/* Diagonals AC and BD */}
          <line x1="108" y1="73" x2="272" y2="167" stroke="#c74337" strokeWidth="2" />
          <line x1="243" y1="89" x2="137" y2="151" stroke="#2c6f9e" strokeWidth="2" />
          <path d="M167 107 A25 25 0 0 0 168 133" fill="none" stroke="#c74337" strokeWidth="1.8" />
          <circle cx="190" cy="120" r="4.5" fill="#1e2d4a" />
          <text x="90" y="70" fontWeight="bold" fill="#1e2d4a">A</text>
          <text x="249" y="84" fontWeight="bold" fill="#1e2d4a">B</text>
          <text x="278" y="178" fontWeight="bold" fill="#1e2d4a">C</text>
          <text x="120" y="162" fontWeight="bold" fill="#1e2d4a">D</text>
          <text x="195" y="114" fontWeight="bold" fill="#1e2d4a">O</text>
          <text x="136" y="123" fontSize="13" fontWeight="bold" fill="#c74337">50°</text>
        </svg>
      );

    // ================= MODEL C =================
    case "ex2-C":
      return (
        <svg direction="ltr" viewBox="0 0 380 210" className="diagram">
          <polygon
            points="190,28 110,110 270,110"
            fill="var(--part-bg)"
            fillOpacity="0.5"
            stroke="var(--primary)"
            strokeWidth="2.8"
          />
          <polygon
            points="110,110 190,192 270,110"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="1.8"
            strokeDasharray="5 4"
          />
          <line x1="190" y1="28" x2="190" y2="192" stroke="#8597b6" strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx="190" cy="110" r="4.5" fill="#c74337" />
          {/* Tick marks on KL and KM */}
          <line x1="145" y1="65" x2="155" y2="73" stroke="#c74337" strokeWidth="2.2" />
          <line x1="235" y1="65" x2="225" y2="73" stroke="#c74337" strokeWidth="2.2" />
          <text x="185" y="20" fontWeight="bold" fill="#1e2d4a">K</text>
          <text x="92" y="115" fontWeight="bold" fill="#1e2d4a">L</text>
          <text x="276" y="115" fontWeight="bold" fill="#1e2d4a">M</text>
          <text x="196" y="104" fontWeight="bold" fill="#c74337">I</text>
          <text x="184" y="206" fontWeight="bold" fill="#6b7a96">K'</text>
          <text x="176" y="60" fontSize="13" fill="#c74337">70°</text>
          <text x="120" y="62" fontSize="12" fill="#3c5488">6 cm</text>
        </svg>
      );

    case "prob1-C":
      return (
        <svg direction="ltr" viewBox="0 0 400 220" className="diagram">
          <polygon
            points="200,25 325,110 200,195 75,110"
            fill="var(--part-bg)"
            fillOpacity="0.45"
            stroke="var(--primary)"
            strokeWidth="2.8"
          />
          <line x1="200" y1="25" x2="200" y2="195" stroke="#3c5488" strokeWidth="2" />
          <line x1="75" y1="110" x2="325" y2="110" stroke="#3c5488" strokeWidth="2" />
          <rect x="200" y="98" width="12" height="12" fill="none" stroke="#c74337" strokeWidth="1.6" />
          <text x="195" y="18" fontWeight="bold" fill="#1e2d4a">R</text>
          <text x="332" y="115" fontWeight="bold" fill="#1e2d4a">S</text>
          <text x="195" y="212" fontWeight="bold" fill="#1e2d4a">T</text>
          <text x="56" y="115" fontWeight="bold" fill="#1e2d4a">U</text>
          <text x="206" y="125" fontWeight="bold" fill="#c74337">O</text>
          <text x="210" y="60" fontSize="13" fill="#c74337">37°</text>
          <text x="174" y="173" fontSize="13" fill="#c74337">37°</text>
          <text x="268" y="63" fontSize="13" fill="#1e2d4a">10 cm</text>
        </svg>
      );

    case "prob2-C":
      return (
        <svg direction="ltr" viewBox="0 0 380 210" className="diagram">
          <rect
            x="65"
            y="35"
            width="250"
            height="140"
            fill="none"
            stroke="#2c4875"
            strokeWidth="2.5"
          />
          <polygon
            points="190,35 315,105 190,175 65,105"
            fill="var(--part-bg)"
            fillOpacity="0.5"
            stroke="var(--primary)"
            strokeWidth="2.6"
          />
          <line x1="190" y1="35" x2="190" y2="175" stroke="#8597b6" strokeWidth="1.6" strokeDasharray="4 3" />
          <line x1="65" y1="105" x2="315" y2="105" stroke="#8597b6" strokeWidth="1.6" strokeDasharray="4 3" />
          <rect x="190" y="93" width="12" height="12" fill="none" stroke="#c74337" strokeWidth="1.5" />
          <circle cx="190" cy="105" r="4" fill="#c74337" />
          <text x="48" y="33" fontWeight="bold" fill="#1e2d4a">A</text>
          <text x="322" y="33" fontWeight="bold" fill="#1e2d4a">B</text>
          <text x="322" y="185" fontWeight="bold" fill="#1e2d4a">C</text>
          <text x="48" y="185" fontWeight="bold" fill="#1e2d4a">D</text>
          <text x="184" y="25" fontWeight="bold" fill="var(--heading)">M</text>
          <text x="323" y="110" fontWeight="bold" fill="var(--heading)">N</text>
          <text x="185" y="195" fontWeight="bold" fill="var(--heading)">P</text>
          <text x="45" y="110" fontWeight="bold" fill="var(--heading)">Q</text>
          <text x="196" y="122" fontWeight="bold" fill="#c74337">O</text>
          <text x="270" y="100" fontSize="12" fill="#c74337">56°</text>
        </svg>
      );

    // ================= MODEL D =================
    case "ex2-D":
      return (
        <svg direction="ltr" viewBox="0 0 360 230" className="diagram">
          <circle cx="180" cy="115" r="85" fill="none" stroke="var(--primary)" strokeWidth="2.6" />
          <polygon
            points="180,30 265,115 180,200 95,115"
            fill="var(--part-bg)"
            fillOpacity="0.45"
            stroke="#2c4875"
            strokeWidth="2.2"
          />
          <line x1="95" y1="115" x2="265" y2="115" stroke="#c74337" strokeWidth="2" />
          <line x1="180" y1="30" x2="180" y2="200" stroke="#c74337" strokeWidth="2" />
          <rect x="180" y="103" width="12" height="12" fill="none" stroke="#c74337" strokeWidth="1.6" />
          <circle cx="180" cy="115" r="4.5" fill="#1e2d4a" />
          <text x="76" y="120" fontWeight="bold" fill="#1e2d4a">A</text>
          <text x="272" y="120" fontWeight="bold" fill="#1e2d4a">B</text>
          <text x="175" y="21" fontWeight="bold" fill="#1e2d4a">C</text>
          <text x="175" y="220" fontWeight="bold" fill="#1e2d4a">D</text>
          <text x="193" y="131" fontWeight="bold" fill="#1e2d4a">O</text>
          <text x="255" y="55" fontSize="13" fill="var(--heading)">(C)</text>
        </svg>
      );

    case "prob1-D":
      return (
        <svg direction="ltr" viewBox="0 0 410 210" className="diagram">
          <polygon
            points="130,45 350,45 270,165 50,165"
            fill="var(--part-bg)"
            fillOpacity="0.45"
            stroke="var(--primary)"
            strokeWidth="2.8"
          />
          {/* Perpendiculars MH and NK */}
          <line x1="130" y1="45" x2="130" y2="165" stroke="#c74337" strokeWidth="2.2" />
          <line x1="350" y1="45" x2="350" y2="165" stroke="#c74337" strokeWidth="2.2" strokeDasharray="5 3" />
          <line x1="270" y1="165" x2="365" y2="165" stroke="#1e2d4a" strokeWidth="1.6" />
          <rect x="130" y="153" width="12" height="12" fill="none" stroke="#c74337" strokeWidth="1.6" />
          <rect x="338" y="153" width="12" height="12" fill="none" stroke="#c74337" strokeWidth="1.6" />
          <text x="122" y="35" fontWeight="bold" fill="#1e2d4a">M</text>
          <text x="348" y="35" fontWeight="bold" fill="#1e2d4a">N</text>
          <text x="264" y="185" fontWeight="bold" fill="#1e2d4a">P</text>
          <text x="38" y="176" fontWeight="bold" fill="#1e2d4a">Q</text>
          <text x="124" y="185" fontWeight="bold" fill="#c74337">H</text>
          <text x="345" y="185" fontWeight="bold" fill="#c74337">K</text>
          <text x="136" y="110" fontSize="13" fill="#c74337">6 cm</text>
          <text x="220" y="36" fontSize="13" fill="#1e2d4a">15 cm</text>
          <text x="64" y="96" fontSize="13" fill="#1e2d4a">10 cm</text>
          <text x="72" y="155" fontSize="12" fill="#2c6f9e">53°</text>
        </svg>
      );

    case "prob2-D":
      return (
        <svg direction="ltr" viewBox="0 0 400 210" className="diagram">
          <polygon
            points="115,40 345,40 285,170 55,170"
            fill="none"
            stroke="#2c4875"
            strokeWidth="2.6"
          />
          <polygon
            points="180,40 345,40 220,170 55,170"
            fill="var(--part-bg)"
            fillOpacity="0.55"
            stroke="var(--primary)"
            strokeWidth="2.4"
          />
          <line x1="345" y1="40" x2="55" y2="170" stroke="#8597b6" strokeWidth="1.6" strokeDasharray="4 3" />
          <line x1="180" y1="40" x2="220" y2="170" stroke="#8597b6" strokeWidth="1.6" strokeDasharray="4 3" />
          <circle cx="200" cy="105" r="4.5" fill="#c74337" />
          <text x="103" y="34" fontWeight="bold" fill="#1e2d4a">A</text>
          <text x="175" y="32" fontWeight="bold" fill="var(--heading)">E</text>
          <text x="350" y="38" fontWeight="bold" fill="#1e2d4a">B</text>
          <text x="291" y="182" fontWeight="bold" fill="#1e2d4a">C</text>
          <text x="215" y="188" fontWeight="bold" fill="var(--heading)">F</text>
          <text x="38" y="182" fontWeight="bold" fill="#1e2d4a">D</text>
          <text x="206" y="102" fontWeight="bold" fill="#c74337">O</text>
          <text x="121" y="64" fontSize="12" fill="#2c6f9e">70°</text>
        </svg>
      );

    // ================= MODEL E =================
    case "ex2-E":
      return (
        <svg direction="ltr" viewBox="0 0 380 210" className="diagram">
          <line x1="55" y1="105" x2="325" y2="105" stroke="#2c4875" strokeWidth="2.2" />
          <line x1="130" y1="25" x2="250" y2="185" stroke="#2c4875" strokeWidth="2.2" />
          <polygon
            points="275,105 228,155 105,105 152,55"
            fill="var(--part-bg)"
            fillOpacity="0.45"
            stroke="var(--primary)"
            strokeWidth="2.2"
          />
          <path d="M220 105 A28 28 0 0 0 207 82" fill="none" stroke="#c74337" strokeWidth="2" />
          <circle cx="190" cy="105" r="4.5" fill="#c74337" />
          <circle cx="275" cy="105" r="4.5" fill="var(--primary-hover)" />
          <circle cx="152" cy="55" r="4.5" fill="var(--primary-hover)" />
          <text x="330" y="109" fontWeight="bold" fill="#1e2d4a">x</text>
          <text x="115" y="25" fontWeight="bold" fill="#1e2d4a">y</text>
          <text x="184" y="124" fontWeight="bold" fill="#c74337">O</text>
          <text x="275" y="95" fontWeight="bold" fill="#1e2d4a">M</text>
          <text x="155" y="47" fontWeight="bold" fill="#1e2d4a">N</text>
          <text x="90" y="96" fontWeight="bold" fill="#6b7a96">M'</text>
          <text x="232" y="170" fontWeight="bold" fill="#6b7a96">N'</text>
          <text x="218" y="88" fontSize="13" fontWeight="bold" fill="#c74337">65°</text>
        </svg>
      );

    case "prob2-E":
      return (
        <svg direction="ltr" viewBox="0 0 360 230" className="diagram">
          <circle cx="180" cy="115" r="85" fill="none" stroke="var(--primary)" strokeWidth="2.6" />
          <polygon
            points="180,30 265,115 180,200 95,115"
            fill="var(--part-bg)"
            fillOpacity="0.45"
            stroke="#2c4875"
            strokeWidth="2.2"
          />
          <line x1="95" y1="115" x2="265" y2="115" stroke="#c74337" strokeWidth="2" />
          <line x1="180" y1="30" x2="180" y2="200" stroke="#c74337" strokeWidth="2" />
          <rect x="180" y="103" width="12" height="12" fill="none" stroke="#c74337" strokeWidth="1.6" />
          <circle cx="180" cy="115" r="4.5" fill="#1e2d4a" />
          <text x="175" y="21" fontWeight="bold" fill="#1e2d4a">P</text>
          <text x="272" y="120" fontWeight="bold" fill="#1e2d4a">Q</text>
          <text x="175" y="220" fontWeight="bold" fill="#1e2d4a">R</text>
          <text x="76" y="120" fontWeight="bold" fill="#1e2d4a">S</text>
          <text x="193" y="131" fontWeight="bold" fill="#c74337">I</text>
          <text x="188" y="75" fontSize="12" fill="#c74337">6 cm</text>
        </svg>
      );

    // ================= MODEL F =================
    case "ex2-F":
      return (
        <svg direction="ltr" viewBox="0 0 390 205" className="diagram">
          <polygon
            points="105,40 325,40 275,165 55,165"
            fill="var(--part-bg)"
            fillOpacity="0.4"
            stroke="var(--primary)"
            strokeWidth="2.6"
          />
          <polygon
            points="105,40 215,40 275,165 165,165"
            fill="var(--primary)"
            fillOpacity="0.14"
            stroke="#2c6f9e"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
          <line x1="105" y1="40" x2="275" y2="165" stroke="#8597b6" strokeWidth="1.5" />
          <line x1="215" y1="40" x2="165" y2="165" stroke="#c74337" strokeWidth="2" />
          <circle cx="190" cy="102.5" r="4.5" fill="#c74337" />
          <circle cx="215" cy="40" r="4.5" fill="#2c6f9e" />
          <circle cx="165" cy="165" r="4.5" fill="#2c6f9e" />
          <text x="90" y="34" fontWeight="bold" fill="#1e2d4a">P</text>
          <text x="210" y="29" fontWeight="bold" fill="#2c6f9e">H</text>
          <text x="330" y="38" fontWeight="bold" fill="#1e2d4a">Q</text>
          <text x="280" y="177" fontWeight="bold" fill="#1e2d4a">R</text>
          <text x="158" y="185" fontWeight="bold" fill="#2c6f9e">H'</text>
          <text x="38" y="177" fontWeight="bold" fill="#1e2d4a">S</text>
          <text x="198" y="102" fontWeight="bold" fill="#c74337">O</text>
        </svg>
      );

    case "prob1-F":
      return (
        <svg direction="ltr" viewBox="0 0 400 205" className="diagram">
          <polygon
            points="115,45 345,45 285,165 55,165"
            fill="var(--part-bg)"
            fillOpacity="0.45"
            stroke="var(--primary)"
            strokeWidth="2.8"
          />
          {/* Angle bisector AE */}
          <line x1="115" y1="45" x2="175" y2="165" stroke="#c74337" strokeWidth="2.4" />
          <path d="M97 79 A36 36 0 0 0 132 79" fill="none" stroke="#c74337" strokeWidth="1.8" />
          <path d="M132 79 A36 36 0 0 0 151 45" fill="none" stroke="#2c6f9e" strokeWidth="1.8" />
          <circle cx="175" cy="165" r="4.2" fill="#c74337" />
          <text x="103" y="36" fontWeight="bold" fill="#1e2d4a">A</text>
          <text x="350" y="42" fontWeight="bold" fill="#1e2d4a">B</text>
          <text x="290" y="178" fontWeight="bold" fill="#1e2d4a">C</text>
          <text x="38" y="178" fontWeight="bold" fill="#1e2d4a">D</text>
          <text x="171" y="185" fontWeight="bold" fill="#c74337">E</text>
          <text x="72" y="153" fontSize="13" fill="#2c6f9e">70°</text>
          <text x="225" y="36" fontSize="13" fill="#1e2d4a">9 cm</text>
          <text x="54" y="102" fontSize="13" fill="#1e2d4a">5 cm</text>
        </svg>
      );

    case "prob2-F":
      return (
        <svg direction="ltr" viewBox="0 0 380 220" className="diagram">
          <polygon
            points="190,26 285,110 190,194 95,110"
            fill="var(--part-bg)"
            fillOpacity="0.45"
            stroke="var(--primary)"
            strokeWidth="2.6"
          />
          <line x1="190" y1="26" x2="190" y2="194" stroke="#c74337" strokeWidth="2.2" />
          <line x1="95" y1="110" x2="285" y2="110" stroke="#2c4875" strokeWidth="2" />
          <rect x="190" y="98" width="12" height="12" fill="none" stroke="#c74337" strokeWidth="1.6" />
          <circle cx="190" cy="110" r="4" fill="#c74337" />
          <text x="185" y="19" fontWeight="bold" fill="#1e2d4a">A</text>
          <text x="292" y="114" fontWeight="bold" fill="#1e2d4a">C</text>
          <text x="76" y="114" fontWeight="bold" fill="#1e2d4a">B</text>
          <text x="185" y="212" fontWeight="bold" fill="#1e2d4a">D</text>
          <text x="198" y="128" fontWeight="bold" fill="#c74337">H</text>
          <text x="160" y="65" fontSize="12" fill="#c74337">37°</text>
          <text x="197" y="75" fontSize="12" fill="#1e2d4a">4 cm</text>
        </svg>
      );

    default:
      return null;
  }
}

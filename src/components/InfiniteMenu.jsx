import { useRef, useState } from "react";
import "./InfiniteMenu.css";

function InfiniteMenu({ items = [], theme = "light", onItemClick }) {
  const [rotation, setRotation] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef({ x: 0, rotation: 0 });
  const extended = [...items, ...items, ...items, ...items];
  const itemAngle = 360 / extended.length;
  const active = Math.round((((-rotation % 360) + 360) % 360) / itemAngle) % extended.length;
  const selected = extended[active % items.length];
  const begin = (event) => { drag.current = { x: event.clientX, rotation }; setDragging(true); event.currentTarget.setPointerCapture?.(event.pointerId); };
  const move = (event) => { if (dragging) setRotation(drag.current.rotation + (event.clientX - drag.current.x) * 0.34); };
  const end = () => setDragging(false);
  return <div className={`infinite-menu infinite-menu--${theme}`}><div className="infinite-menu__stage" onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={end}><div className="infinite-menu__sphere" style={{ transform: `rotateY(${rotation}deg)` }}>{extended.map((item, index) => { const angle = index * itemAngle; const current = index === active; return <button key={`${item.title}-${index}`} type="button" className={`infinite-menu__tile${current ? " is-active" : ""}`} style={{ transform: `translate(-50%, -50%) rotateY(${angle}deg) translateZ(300px)` }} onClick={() => { if (!dragging) onItemClick?.(item, index % items.length); }}><span className="infinite-menu__art"><i /><i /><i /></span><span className="infinite-menu__number">{String((index % items.length) + 1).padStart(2, "0")}</span><strong>{item.title}</strong></button>; })}</div><div className="infinite-menu__selection"><span>Selected capability</span><strong>{selected?.title}</strong><p>{selected?.description}</p></div></div><p className="infinite-menu__hint">Drag to explore capabilities</p></div>;
}

export default InfiniteMenu;

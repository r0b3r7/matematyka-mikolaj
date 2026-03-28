import { useState, useCallback, useRef, useEffect } from "react";
import "./App.css";

/* ───────── helpers ───────── */

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateDivision(countBelow = 7, countAbove = 3) {
  const tasks = [];
  const divisors = [3, 4, 5, 6, 7, 8, 9];

  while (tasks.length < countBelow) {
    const b = divisors[randInt(0, divisors.length - 1)];
    const result = randInt(10, 99);
    const a = result * b;
    if (a <= 999 && a >= 20 && !tasks.some((t) => t.a === a && t.b === b)) {
      tasks.push({ a, b, result, op: "÷" });
    }
  }

  while (tasks.length < countBelow + countAbove) {
    const b = divisors[randInt(0, divisors.length - 1)];
    const result = randInt(100, 200);
    const a = result * b;
    if (a <= 999 && !tasks.some((t) => t.a === a && t.b === b)) {
      tasks.push({ a, b, result, op: "÷", hard: true });
    }
  }

  return tasks;
}

function generateMultiplication() {
  const tasks = [];

  while (tasks.length < 10) {
    const a = randInt(3, 45);
    const b = randInt(3, 15);
    const result = a * b;
    if (
      result <= 999 &&
      result >= 20 &&
      !tasks.some((t) => t.a === a && t.b === b)
    ) {
      tasks.push({ a, b, result, op: "×" });
    }
  }

  return tasks;
}

function generateSet() {
  return {
    division: generateDivision(),
    multiplication: generateMultiplication(),
    id: Date.now(),
  };
}

/* ───────── components ───────── */

function TaskRow({ task, index, answer, onChange, checked, inputRef }) {
  const isCorrect = checked && parseInt(answer) === task.result;
  const isWrong = checked && answer !== "" && parseInt(answer) !== task.result;
  const isEmpty = checked && answer === "";

  let rowClass = "task-row";
  if (task.hard) rowClass += " task-row--hard";
  if (isCorrect) rowClass += " task-row--correct";
  if (isWrong || isEmpty) rowClass += " task-row--wrong";

  return (
    <tr className={rowClass}>
      <td className="col-nr">
        {index + 1}.{task.hard && <span className="star"> ★</span>}
      </td>
      <td className="col-task">
        {task.a} {task.op} {task.b} =
      </td>
      <td className="col-answer">
        <input
          ref={inputRef}
          type="number"
          inputMode="numeric"
          value={answer}
          onChange={(e) => onChange(e.target.value)}
          disabled={checked}
          className={`answer-input ${isCorrect ? "input--correct" : ""} ${isWrong || isEmpty ? "input--wrong" : ""}`}
          placeholder="?"
        />
        {(isWrong || isEmpty) && (
          <span className="correct-answer">{task.result}</span>
        )}
        {isCorrect && <span className="check-mark">✓</span>}
      </td>
    </tr>
  );
}

function Section({ title, accent, tasks, answers, onAnswerChange, checked, inputRefs, startIndex }) {
  return (
    <div className={`section section--${accent}`}>
      <div className={`section-header section-header--${accent}`}>
        {title}
      </div>
      <table className="task-table">
        <thead>
          <tr className="subheader">
            <th className="col-nr">Nr</th>
            <th className="col-task">Zadanie</th>
            <th className="col-answer">Wynik</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task, i) => (
            <TaskRow
              key={i}
              task={task}
              index={i}
              answer={answers[i]}
              onChange={(val) => onAnswerChange(i, val)}
              checked={checked}
              inputRef={(el) => {
                if (inputRefs) inputRefs.current[startIndex + i] = el;
              }}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ScoreBar({ correct, total }) {
  const pct = Math.round((correct / total) * 100);
  let emoji, message;
  if (pct === 100) { emoji = "🏆"; message = "Perfekcyjnie!"; }
  else if (pct >= 80) { emoji = "🎉"; message = "Świetna robota!"; }
  else if (pct >= 50) { emoji = "👍"; message = "Dobrze, ale poćwicz jeszcze!"; }
  else { emoji = "💪"; message = "Nie poddawaj się!"; }

  return (
    <div className="score-bar">
      <div className="score-bar__fill" style={{ width: `${pct}%` }} />
      <span className="score-bar__text">
        {emoji} {correct} / {total} poprawnych — {message}
      </span>
    </div>
  );
}

/* ───────── main app ───────── */

export default function App() {
  const [taskSet, setTaskSet] = useState(generateSet);
  const [divAnswers, setDivAnswers] = useState(Array(10).fill(""));
  const [mulAnswers, setMulAnswers] = useState(Array(10).fill(""));
  const [checked, setChecked] = useState(false);
  const [name, setName] = useState("");
  const inputRefs = useRef([]);

  const allTasks = [...taskSet.division, ...taskSet.multiplication];
  const allAnswers = [...divAnswers, ...mulAnswers];

  const handleNewSet = useCallback(() => {
    setTaskSet(generateSet());
    setDivAnswers(Array(10).fill(""));
    setMulAnswers(Array(10).fill(""));
    setChecked(false);
  }, []);

  const handleCheck = () => setChecked(true);

  const correctCount = checked
    ? allTasks.filter((t, i) => parseInt(allAnswers[i]) === t.result).length
    : 0;

  const answeredCount = allAnswers.filter((a) => a !== "").length;

  // Enter key moves to next input
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Enter" && !checked) {
        const idx = inputRefs.current.findIndex(
          (ref) => ref === document.activeElement
        );
        if (idx >= 0 && idx < 19) {
          inputRefs.current[idx + 1]?.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [checked]);

  return (
    <div className="app">
      <div className="worksheet">
        {/* Header */}
        <div className="header">
          <div className="header__line" />
          <h1 className="header__title">Karta pracy z matematyki</h1>
          <p className="header__subtitle">
            Dzielenie i mnożenie · zakres do 1000
          </p>
          <div className="header__line header__line--green" />
        </div>

        {/* Name input */}
        <div className="name-row">
          <label className="name-label">
            Imię:
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="name-input"
              placeholder="Mikołaj"
            />
          </label>
        </div>

        {/* Legend */}
        <p className="legend">
          <span className="legend-star">★</span> = zadanie z dzielenia, w
          którym wynik jest większy niż 100
        </p>

        {/* Task sections */}
        <div className="sections">
          <Section
            title="Dzielenie ÷"
            accent="blue"
            tasks={taskSet.division}
            answers={divAnswers}
            onAnswerChange={(i, val) => {
              const next = [...divAnswers];
              next[i] = val;
              setDivAnswers(next);
            }}
            checked={checked}
            inputRefs={inputRefs}
            startIndex={0}
          />
          <Section
            title="Mnożenie ×"
            accent="green"
            tasks={taskSet.multiplication}
            answers={mulAnswers}
            onAnswerChange={(i, val) => {
              const next = [...mulAnswers];
              next[i] = val;
              setMulAnswers(next);
            }}
            checked={checked}
            inputRefs={inputRefs}
            startIndex={10}
          />
        </div>

        {/* Score */}
        {checked && <ScoreBar correct={correctCount} total={20} />}

        {/* Actions */}
        <div className="actions">
          {!checked ? (
            <button
              className="btn btn--check"
              onClick={handleCheck}
              disabled={answeredCount === 0}
            >
              Sprawdź odpowiedzi ({answeredCount}/20)
            </button>
          ) : (
            <button className="btn btn--new" onClick={handleNewSet}>
              Nowy zestaw zadań
            </button>
          )}
        </div>

        <p className="footer-msg">
          Powodzenia{name ? `, ${name}` : ""}! 💪
        </p>
      </div>
    </div>
  );
}

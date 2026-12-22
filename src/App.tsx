import { Cover } from "./Cover";
import { Prologue, Timeline } from "./Story";
import { Comparison, Competition } from "./Comparison";
import { Counter, Afterword } from "./Counter";
import { Notes } from "./Notes";

export default function App() {
  return (
    <>
      <main>
        <Cover />
        <Prologue />
        <Timeline />
        <Comparison />
        <Competition />
        <Counter />
        <Afterword />
      </main>
      <Notes />
    </>
  );
}

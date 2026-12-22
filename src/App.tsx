import { Accident, Cover } from "./Cover";
import { Duds } from "./Duds";
import { Press } from "./Press";
import { Deal, Gate } from "./Garden";
import { Fall } from "./Fall";
import { Pile } from "./Pile";
import { Florida } from "./Florida";
import { Counter } from "./Counter";
import { Again } from "./Again";
import { Notes } from "./Notes";

export default function App() {
  return (
    <>
      <main>
        <Cover />
        <Accident />
        <Duds />
        <Press />
        <Deal />
        <Gate />
        <Fall />
        <Pile />
        <Florida />
        <Counter />
        <Again />
      </main>
      <Notes />
    </>
  );
}

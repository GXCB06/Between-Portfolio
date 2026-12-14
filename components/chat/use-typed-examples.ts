import { useEffect, useState } from "react";
import { ASK_PLACEHOLDER } from "@/components/chat/ask-box";

/** All of these have ready-made answers. */
const EXAMPLES = ["What have you built?", "What's your role in a team?", "Have you written a book?"];

/**
 * Placeholder text that types a few example questions once, then rests. It stops as soon
 * as the visitor uses the input, and never starts for people who prefer less motion.
 */
export function useTypedExamples(isOn: boolean) {
  const [isRunning, setIsRunning] = useState(isOn);
  const [typed, setTyped] = useState(ASK_PLACEHOLDER);

  useEffect(() => {
    if (!isRunning || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const wait = (ms: number) =>
      new Promise((resolve) => {
        timer = window.setTimeout(resolve, ms);
      });

    const play = async () => {
      await wait(1800);
      for (const example of EXAMPLES) {
        for (let length = 1; length <= example.length; length++) {
          setTyped(example.slice(0, length));
          await wait(45);
        }
        await wait(1500);
        for (let length = example.length - 1; length > 0; length--) {
          setTyped(example.slice(0, length));
          await wait(15);
        }
      }
      setIsRunning(false);
    };
    void play();
    // A cleared timer never resolves, which also ends the loop above.
    return () => window.clearTimeout(timer);
  }, [isRunning]);

  return { placeholder: isRunning ? typed : ASK_PLACEHOLDER, stop: () => setIsRunning(false) };
}

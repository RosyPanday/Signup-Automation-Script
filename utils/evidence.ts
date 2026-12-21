import type {
  Reporter,
  TestCase,
  TestResult,
  FullResult,
} from "@playwright/test/reporter";
import {
  appendFileSync,
  copyFileSync,
  mkdirSync,
  writeFileSync,
} from "node:fs";

export default class Evidence implements Reporter {
  onBegin() {
    mkdirSync("videos", { recursive: true });
    writeFileSync("execution.log", new Date().toISOString() + "\n");
  }
  onTestEnd(test: TestCase, result: TestResult) {
    const id = test.title.split(" ")[0];
    const status =
      test.expectedStatus === "failed" && result.status === "failed"
        ? "expected failure"
        : result.status;
    appendFileSync(
      "execution.log",
      status + " " + test.title + " " + result.duration + "ms\n",
    );
    for (const file of result.attachments) {
      if (file.name === "video" && file.path)
        copyFileSync(file.path, "videos/" + id + ".webm");
    }
  }
  onEnd(result: FullResult) {
    appendFileSync(
      "execution.log",
      result.status + " " + result.duration + "ms\n",
    );
  }
}

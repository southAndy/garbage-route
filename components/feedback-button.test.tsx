// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import FeedbackButton from "./feedback-button";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_TALLY_FORM_URL", "https://tally.so/r/abc");
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value() { this.setAttribute("open", ""); } });
  Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value() { this.removeAttribute("open"); this.dispatchEvent(new Event("close")); } });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllEnvs(); document.body.style.overflow = ""; });

it("伺服器輸出的 HTML 只有按鈕，不含對話框與重複說明文字", () => {
  const html = renderToString(<FeedbackButton label="回報此站資訊" summary="第 1 站" />);
  expect(html).toContain("回報此站資訊");
  expect(html).not.toContain("<dialog");
  expect(html).not.toContain("Tally");
});

it("按下按鈕才掛載並開啟對話框，帶入表單與摘要", () => {
  const onOpen = vi.fn();
  render(<FeedbackButton label="回報此站資訊" summary="第 1 站" context={{ entry: "stop", stop_id: "s1" }} onOpen={onOpen} />);
  expect(document.querySelector("dialog")).toBeNull();

  fireEvent.click(screen.getByRole("button", { name: "回報此站資訊" }));

  const dialog = document.querySelector("dialog")!;
  expect(dialog.hasAttribute("open")).toBe(true);
  expect(onOpen).toHaveBeenCalledTimes(1);
  expect(dialog.textContent).toContain("第 1 站");
  expect(dialog.querySelector("iframe")!.getAttribute("src")).toContain("stop_id=s1");
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "關閉回饋表單" }));
  expect(document.body.style.overflow).toBe("hidden");
});

it("關閉後保留已載入的表單，重新開啟不會重建 iframe", () => {
  render(<FeedbackButton label="回報此站資訊" />);
  fireEvent.click(screen.getByRole("button", { name: "回報此站資訊" }));
  const frame = document.querySelector("iframe");

  fireEvent.click(screen.getByRole("button", { name: "關閉回饋表單", hidden: true }));
  expect(document.querySelector("dialog")!.hasAttribute("open")).toBe(false);
  expect(document.body.style.overflow).toBe("");

  fireEvent.click(screen.getByRole("button", { name: "回報此站資訊" }));
  expect(document.querySelector("dialog")!.hasAttribute("open")).toBe(true);
  expect(document.querySelector("iframe")).toBe(frame);
});

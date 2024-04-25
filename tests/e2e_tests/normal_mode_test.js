import { assert, context, setup, should, teardown } from "../vendor/shoulda.js";
import * as e2e from "./harness.js";

const tallPage = `<div style="height: 5000px">Tall page</div>`;

context("normal mode", () => {
  setup(e2e.setup);
  teardown(e2e.teardown);

  should("cycle through visible scrollable containers with s", async ({ tab }) => {
    await tab.harness.setSettings({ smoothScroll: false, scrollStepSize: 60 });
    await tab.load(`
      <style>section { height: 100px; overflow: auto; }</style>
      <section>${tallPage}</section>
      <section style="visibility: hidden">${tallPage}</section>
      <section>${tallPage}</section>
      <section>${tallPage}</section>
    `);
    const positions = () =>
      tab.evaluate(() => Array.from(document.querySelectorAll("section"), (el) => el.scrollTop));

    await tab.keys("j");
    assert.equal([60, 0, 0, 0], await positions());
    await tab.keys("sj");
    assert.equal([60, 0, 60, 0], await positions());
    await tab.keys("sj");
    assert.equal([60, 0, 60, 60], await positions());
    await tab.keys("sj");
    assert.equal([120, 0, 60, 60], await positions());
  });

  should("use a custom key mapping from settings", async ({ tab }) => {
    await tab.harness.setSettings({ keyMappings: "map x scrollToBottom" });
    await tab.load(tallPage);
    await tab.keys("x");
    await tab.waitFor(() =>
      tab.evaluate(() => globalThis.scrollY + globalThis.innerHeight >= document.body.scrollHeight)
    );
  });

  should("ignore keys on a page matched by an exclusion rule", async ({ tab }) => {
    await tab.harness.setSettings({
      exclusionRules: [{ pattern: "http://localhost*", passKeys: "" }],
    });
    await tab.load(`<a href="/fixtures/link_destination.html">target</a>`);
    await tab.keys("f");
    assert.equal([], await tab.hintMarkers());
  });
});

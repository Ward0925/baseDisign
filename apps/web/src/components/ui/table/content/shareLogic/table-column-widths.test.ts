import { describe, expect, it } from "vitest";
import { copyTableHeaderWidths } from "./table-column-widths";

function mockWidth(element: HTMLElement, width: number) {
  element.getBoundingClientRect = () =>
    ({
      height: 40,
      width,
      top: 0,
      bottom: 40,
      left: 0,
      right: width,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }) as DOMRect;
}

describe("copyTableHeaderWidths", () => {
  it("copies source column widths onto the pinned header", () => {
    const sourceTable = document.createElement("table");
    const sourceRow = sourceTable.createTHead().insertRow();
    const nameHead = document.createElement("th");
    const statusHead = document.createElement("th");
    nameHead.textContent = "名稱";
    statusHead.textContent = "狀態";
    sourceRow.append(nameHead, statusHead);

    const targetTable = document.createElement("table");
    const targetRow = targetTable.createTHead().insertRow();
    const pinnedName = document.createElement("th");
    const pinnedStatus = document.createElement("th");
    pinnedName.textContent = "名稱";
    pinnedStatus.textContent = "狀態";
    targetRow.append(pinnedName, pinnedStatus);

    document.body.append(sourceTable, targetTable);
    mockWidth(sourceTable, 160);
    mockWidth(nameHead, 96);
    mockWidth(statusHead, 64);

    copyTableHeaderWidths(sourceTable, targetTable);

    expect(pinnedName.style.width).toBe("96px");
    expect(pinnedName.style.minWidth).toBe("96px");
    expect(pinnedStatus.style.width).toBe("64px");
    expect(targetTable.style.width).toBe("160px");
    expect(targetTable.style.tableLayout).toBe("fixed");

    sourceTable.remove();
    targetTable.remove();
  });
});

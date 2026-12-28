import type { ReactNode } from "react";
import { Group, Panel, Separator, useDefaultLayout } from "react-resizable-panels";

/** Three columns (problem | editor over console | optional tutor), with sizes saved per arrangement. */
export function WideLayout({ tutorOpen, left, editor, consolePanel, tutor, storageKey = "cj-workspace" }: { tutorOpen: boolean; left: ReactNode; editor: ReactNode; consolePanel: ReactNode; tutor: ReactNode; storageKey?: string }) {
  const panelIds = tutorOpen ? ["left", "right", "tutor"] : ["left", "right"];
  const columns = useDefaultLayout({ id: storageKey, panelIds, storage: localStorage });
  const rows = useDefaultLayout({ id: `${storageKey}-editor`, storage: localStorage });
  return (
    <Group key={tutorOpen ? "with-tutor" : "plain"} orientation="horizontal" defaultLayout={columns.defaultLayout} onLayoutChanged={columns.onLayoutChanged}>
      <Panel id="left" defaultSize={tutorOpen ? "34" : "44"} minSize="22">{left}</Panel>
      <Separator />
      <Panel id="right" minSize="30">
        <Group orientation="vertical" defaultLayout={rows.defaultLayout} onLayoutChanged={rows.onLayoutChanged}>
          <Panel id="editor" defaultSize="64" minSize="25">{editor}</Panel>
          <Separator />
          <Panel id="console" defaultSize="36" minSize="15">{consolePanel}</Panel>
        </Group>
      </Panel>
      {tutorOpen && (
        <>
          <Separator />
          <Panel id="tutor" defaultSize="28" minSize="22">{tutor}</Panel>
        </>
      )}
    </Group>
  );
}

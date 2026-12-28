import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { DashboardPage } from "@/pages/dashboard/DashboardPage";
import { DesignSpecPage } from "@/pages/design-spec/DesignSpecPage";
import { ExamplePage } from "@/pages/examples/ExamplePage";
import { PlaceholderPage } from "@/pages/placeholder/PlaceholderPage";
import { SystemPage } from "@/pages/system/SystemPage";
import { flattenNavPages } from "@/features/nav/shareLogic/menu";

const pages = flattenNavPages();

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        {pages.map((page) => {
          const element =
            page.path === "/" ? (
              <DashboardPage />
            ) : page.path === "/system" ? (
              <SystemPage />
            ) : page.path === "/examples" ? (
              <ExamplePage />
            ) : page.path.startsWith("/design-spec/") ? (
              <DesignSpecPage />
            ) : (
              <PlaceholderPage />
            );

          if (page.path === "/") {
            return <Route key={page.id} index element={element} />;
          }

          return (
            <Route key={page.id} path={page.path.slice(1)} element={element} />
          );
        })}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

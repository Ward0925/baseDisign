import { useLocation } from "react-router-dom";
import { SpecDoc } from "@/features/design-spec/SpecDoc";
import { findDesignSpec } from "@/features/design-spec/shareLogic/catalog";
import { PageHeader } from "@/pages/shareLogic/PageHeader";
import { PlaceholderPage } from "@/pages/placeholder/PlaceholderPage";

export function DesignSpecPage() {
  const { pathname } = useLocation();
  const spec = findDesignSpec(pathname);

  if (!spec) {
    return <PlaceholderPage />;
  }

  return (
    <>
      <PageHeader
        eyebrow={spec.eyebrow}
        title={spec.title}
        description={spec.description}
      />
      <SpecDoc spec={spec} />
    </>
  );
}

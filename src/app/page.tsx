import { WorkflowStudio } from "@/components/workflow-studio";
import {
  agentRoster,
  architectureLayers,
  headlineImpact,
  productName,
  productTagline,
  submissionAssets,
} from "@/lib/briefing";
import { scenarioSummaries } from "@/lib/scenarios";

export default function Home() {
  return (
    <WorkflowStudio
      productName={productName}
      productTagline={productTagline}
      scenarios={scenarioSummaries}
      headlineImpact={headlineImpact}
      agentRoster={agentRoster}
      architectureLayers={architectureLayers}
      submissionAssets={submissionAssets}
    />
  );
}

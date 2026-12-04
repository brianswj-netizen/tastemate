import { MOCK_IZAKAYA_ANALYSIS } from "@/data/mock-menu-jp";
import { uid } from "@/lib/utils";
import type { MenuAnalysis } from "@/types";
import type { MenuVisionProvider } from "../menu-vision";

export class MockMenuVisionProvider implements MenuVisionProvider {
  async analyze(input: { imageBase64?: string; useSample?: boolean }): Promise<MenuAnalysis> {
    // Always return deterministic JP izakaya sample in Mock Mode
    const base = structuredClone(MOCK_IZAKAYA_ANALYSIS);
    return {
      ...base,
      id: uid("mock-scan"),
      mock: true,
      notes: [
        ...base.notes,
        input.imageBase64
          ? "업로드된 이미지는 Mock Mode에서 분석되지 않습니다. 샘플 결과가 표시됩니다."
          : "샘플 메뉴 분석 결과입니다.",
      ],
    };
  }
}

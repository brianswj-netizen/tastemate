import { MOCK_IZAKAYA_ANALYSIS } from "@/data/mock-menu-jp";
import { isMockAi } from "@/lib/env";
import { uid } from "@/lib/utils";
import { MenuAnalysisSchema, type MenuAnalysis } from "@/types";
import { OpenAIMenuVisionProvider } from "./providers/openai-menu-vision";
import { MockMenuVisionProvider } from "./providers/mock-menu-vision";

export interface MenuVisionProvider {
  analyze(input: { imageBase64?: string; useSample?: boolean }): Promise<MenuAnalysis>;
}

export class MenuVisionService {
  constructor(private provider: MenuVisionProvider) {}

  static create(): MenuVisionService {
    if (isMockAi()) {
      return new MenuVisionService(new MockMenuVisionProvider());
    }
    return new MenuVisionService(new OpenAIMenuVisionProvider());
  }

  async analyze(input: { imageBase64?: string; useSample?: boolean } = {}): Promise<MenuAnalysis> {
    const raw = await this.provider.analyze(input);
    return MenuAnalysisSchema.parse(raw);
  }
}

export { MOCK_IZAKAYA_ANALYSIS, uid };

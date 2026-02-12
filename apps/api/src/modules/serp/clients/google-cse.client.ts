import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios from "axios";

interface GoogleCseItem {
  title: string;
  link: string;
  snippet?: string;
}

interface GoogleCseResponse {
  items?: GoogleCseItem[];
}

@Injectable()
export class GoogleCseClient {
  private readonly logger = new Logger(GoogleCseClient.name);

  constructor(private readonly configService: ConfigService) {}

  async fetchTopResults(keyword: string, locale: string) {
    const apiKey = this.configService.get<string>("GOOGLE_CSE_API_KEY");
    const cx = this.configService.get<string>("GOOGLE_CSE_CX");

    if (!apiKey || !cx) {
      this.logger.warn("Google CSE credentials missing. Returning deterministic mock SERP payload.");
      return Array.from({ length: 10 }).map((_, index) => ({
        rank: index + 1,
        title: `${keyword} - competitor result ${index + 1}`,
        url: `https://example${index + 1}.com/${encodeURIComponent(keyword)}`,
        snippet: `Mock SERP snippet for ${keyword} in ${locale} result ${index + 1}.`
      }));
    }

    const { data } = await axios.get<GoogleCseResponse>("https://www.googleapis.com/customsearch/v1", {
      params: {
        key: apiKey,
        cx,
        q: keyword,
        num: 10,
        hl: locale
      },
      timeout: 10_000
    });

    return (data.items ?? []).slice(0, 10).map((item, index) => ({
      rank: index + 1,
      title: item.title,
      url: item.link,
      snippet: item.snippet ?? ""
    }));
  }
}

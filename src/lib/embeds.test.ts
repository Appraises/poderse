import { describe, expect, it } from "vitest";
import { socialPost, youtubeEmbedUrl, youtubeId } from "./embeds";

describe("youtubeId", () => {
  it("extrai o id das formas comuns de URL", () => {
    expect(youtubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(
      "dQw4w9WgXcQ"
    );
    expect(youtubeId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(youtubeId("https://www.youtube.com/embed/dQw4w9WgXcQ")).toBe(
      "dQw4w9WgXcQ"
    );
    expect(youtubeId("https://www.youtube.com/shorts/dQw4w9WgXcQ")).toBe(
      "dQw4w9WgXcQ"
    );
    // Transmissão ao vivo — comum em sessão da ALESE.
    expect(youtubeId("https://www.youtube.com/live/dQw4w9WgXcQ")).toBe(
      "dQw4w9WgXcQ"
    );
  });

  it("ignora parâmetros extras como tempo e lista", () => {
    expect(
      youtubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s&list=PL1")
    ).toBe("dQw4w9WgXcQ");
  });

  it("aceita o id puro", () => {
    expect(youtubeId("dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
  });

  it("recusa entradas inválidas e outros domínios", () => {
    expect(youtubeId("")).toBeNull();
    expect(youtubeId("não é url")).toBeNull();
    expect(youtubeId("https://vimeo.com/12345")).toBeNull();
    expect(youtubeId("https://www.youtube.com/watch?v=curto")).toBeNull();
  });

  it("monta a URL de incorporação sem cookies", () => {
    expect(youtubeEmbedUrl("https://youtu.be/dQw4w9WgXcQ")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"
    );
    expect(youtubeEmbedUrl("inválido")).toBeNull();
  });
});

describe("socialPost", () => {
  it("aceita posts do X e do Twitter, normalizando para x.com", () => {
    expect(socialPost("https://twitter.com/usuario/status/123456")).toEqual({
      platform: "x",
      url: "https://x.com/usuario/status/123456",
    });
    expect(socialPost("https://x.com/usuario/status/123456")).toEqual({
      platform: "x",
      url: "https://x.com/usuario/status/123456",
    });
  });

  it("aceita post, reel e tv do Instagram", () => {
    expect(socialPost("https://www.instagram.com/p/AbC-123/")).toEqual({
      platform: "instagram",
      url: "https://www.instagram.com/p/AbC-123/",
    });
    expect(socialPost("https://instagram.com/reel/XyZ_9")?.platform).toBe(
      "instagram"
    );
  });

  it("recusa domínio não permitido", () => {
    expect(socialPost("https://facebook.com/algum/post/1")).toBeNull();
    expect(socialPost("https://site-malicioso.com/x/status/1")).toBeNull();
  });

  it("recusa http sem TLS e URLs malformadas", () => {
    expect(socialPost("http://x.com/usuario/status/1")).toBeNull();
    expect(socialPost("javascript:alert(1)")).toBeNull();
    expect(socialPost("")).toBeNull();
  });

  it("recusa perfil sem post específico", () => {
    expect(socialPost("https://x.com/usuario")).toBeNull();
  });
});

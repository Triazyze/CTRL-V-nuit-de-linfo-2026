const sprites = {
  melee: { url: '/mob-melee.png', x: 14, y: 92, largeur: 1224, hauteur: 1063 },
  tireur: { url: '/mob-tireur.png', x: 101, y: 112, largeur: 1052, hauteur: 1054 },
  gardien: { url: '/gardien-archives.png', x: 12, y: 7, largeur: 1230, hauteur: 1210 },
  brute: { url: '/briseur-memoire.png', x: 0, y: 4, largeur: 1278, hauteur: 1224 },
};

type Ennemi = keyof typeof sprites;
export type ImagesEnnemis = Record<Ennemi, HTMLImageElement>;

export function chargerSpritesEnnemis(): ImagesEnnemis {
  const images = { melee: new Image(), tireur: new Image(), gardien: new Image(), brute: new Image() };
  for (const type of ['melee', 'tireur', 'gardien', 'brute'] as const) {
    images[type].src = sprites[type].url;
  }
  return images;
}

export function dessinerSpriteEnnemi(
  contexte: CanvasRenderingContext2D, images: ImagesEnnemis, type: Ennemi,
  x: number, y: number, taille: number,
) {
  const image = images[type];
  if (!image.complete || !image.naturalWidth) return false;

  const sprite = sprites[type];
  const ratio = taille / Math.max(sprite.largeur, sprite.hauteur);
  const largeur = sprite.largeur * ratio;
  const hauteur = sprite.hauteur * ratio;
  contexte.drawImage(image, sprite.x, sprite.y, sprite.largeur, sprite.hauteur,
    x - largeur / 2, y - hauteur / 2, largeur, hauteur);
  return true;
}

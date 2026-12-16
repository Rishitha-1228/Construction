// Material catalogue. SAMPLE prices (Rs.) for illustration: replace with your real rates and items.
const G = (a, b) => `linear-gradient(135deg, ${a}, ${b})`;
const WOOD = (a, b) => `repeating-linear-gradient(95deg, ${a} 0 7px, ${b} 7px 9px)`;
const VEIN = (base, v) => `linear-gradient(120deg, transparent 40%, ${v} 41% 42%, transparent 43%), linear-gradient(60deg, transparent 55%, ${v} 56% 57%, transparent 58%), ${base}`;
const DOTS = (base, d) => `radial-gradient(${d} 1.5px, transparent 2px) 0 0/10px 10px, ${base}`;

export const CATEGORIES = ['Tiles', 'Paint', 'Wood', 'Marble & stone', 'Fittings'];
// [id, category, name, price, unit, quality 1-5, finish, durability, swatch]
const RAW = [
  ['t1', 'Tiles', 'Matte vitrified 600x600', 55, 'sq ft', 3, 'Matte', 'Good, easy to clean', G('#d8d4cb', '#c4bfb2')],
  ['t2', 'Tiles', 'Glossy porcelain 800x800', 85, 'sq ft', 4, 'Glossy', 'Very good, stain resistant', G('#f2efe8', '#dedacf')],
  ['t3', 'Tiles', 'Anti-skid bathroom tile', 48, 'sq ft', 3, 'Textured', 'Good, slip resistant', DOTS('#9fb4bb', '#7f979f')],
  ['t4', 'Tiles', 'Large-format porcelain slab', 180, 'sq ft', 5, 'Polished', 'Excellent, few grout lines', VEIN('#ece8e0', '#bfb8a8')],
  ['p1', 'Paint', 'Economy interior emulsion', 280, 'litre', 2, 'Matte', 'Basic, 3 to 4 years', G('#f3efe6', '#e8e2d2')],
  ['p2', 'Paint', 'Premium interior emulsion', 520, 'litre', 4, 'Soft sheen', 'Washable, 6 to 8 years', G('#e9dfcc', '#d8c9a8')],
  ['p3', 'Paint', 'Luxury silk finish', 780, 'litre', 5, 'Silk', 'Stain proof, 8 to 10 years', G('#cfd8e0', '#b4c2cf')],
  ['p4', 'Paint', 'Exterior weatherproof', 620, 'litre', 4, 'Matte', 'Rain and algae resistant', G('#e8d5b8', '#d5b98f')],
  ['w1', 'Wood', 'Laminate flooring', 45, 'sq ft', 2, 'Wood grain', 'Fair, avoid water', WOOD('#a9794f', '#94653f')],
  ['w2', 'Wood', 'Commercial plywood (19mm)', 70, 'sq ft', 3, 'Raw', 'Good for furniture', WOOD('#d9b27a', '#c99f63')],
  ['w3', 'Wood', 'Engineered oak flooring', 145, 'sq ft', 4, 'Satin', 'Very good', WOOD('#c89a62', '#b5864f')],
  ['w4', 'Wood', 'Teak veneer panel', 210, 'sq ft', 5, 'Natural', 'Excellent, premium look', WOOD('#8a5a32', '#74482a')],
  ['m1', 'Marble & stone', 'Indian white marble', 110, 'sq ft', 3, 'Polished', 'Good, needs sealing', VEIN(G('#f4f2ee', '#e7e3db'), '#c9c3b6')],
  ['m2', 'Marble & stone', 'Black granite', 90, 'sq ft', 4, 'Polished', 'Very good, heat proof', DOTS('#2a2a2d', '#555')],
  ['m3', 'Marble & stone', 'Engineered quartz', 260, 'sq ft', 4, 'Polished', 'Very good, non porous', DOTS(G('#eceae6', '#dcd8d0'), '#c4c0b6')],
  ['m4', 'Marble & stone', 'Statuario-style marble', 450, 'sq ft', 5, 'Honed', 'Excellent, luxury look', VEIN(G('#fafaf8', '#eeece7'), '#8f8a80')],
  ['f1', 'Fittings', 'Standard CP fittings set', 4500, 'set', 3, 'Chrome', 'Good', G('#d5d9dd', '#aeb4ba')],
  ['f2', 'Fittings', 'Premium brushed brass set', 12000, 'set', 5, 'Brushed brass', 'Excellent, tarnish resistant', G('#d9b668', '#b8923e')],
  ['f3', 'Fittings', 'Basic switch plate', 120, 'piece', 3, 'Plastic', 'Good', G('#f7f7f5', '#e6e6e1')],
  ['f4', 'Fittings', 'Modular premium switch', 350, 'piece', 4, 'Glass finish', 'Very good', G('#3a3f47', '#20242a')],
  ['f5', 'Fittings', 'Door handle set', 1800, 'set', 3, 'Satin steel', 'Good', G('#c6cbd0', '#9ea5ad')],
];
export const MATERIALS = RAW.map(([id, cat, name, price, unit, quality, finish, durability, swatch]) => ({ id, cat, name, price, unit, quality, finish, durability, swatch }));

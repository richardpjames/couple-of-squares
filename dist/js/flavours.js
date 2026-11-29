export const FLAVOURS = [
  { name: 'Dairy', examples: 'Milk, cream, butter', description: 'Soft, creamy notes with the comforting character of fresh dairy.', colour: '#ead9b8' },
  { name: 'Caramel', examples: 'Toffee, fudge, honey', description: 'Cooked-sugar flavours ranging from mellow honey to deep toffee.', colour: '#c99442' },
  { name: 'Nutty', examples: 'Hazelnut, almond, peanut', description: 'Rounded, savoury flavours recalling toasted or raw nuts.', colour: '#b89568' },
  { name: 'Roasted', examples: 'Coffee, toast, malt', description: 'Warm, browned flavours shaped by roasting and caramelisation.', colour: '#a76542' },
  { name: 'Earthy', examples: 'Wood, tobacco, tea, smoke', description: 'Dry, grounded flavours with woody, smoky or leafy qualities.', colour: '#7d8060' },
  { name: 'Floral', examples: 'Blossom, jasmine, delicate aromatics', description: 'Light aromatic notes that suggest flowers and perfume.', colour: '#a99ab8' },
  { name: 'Fruity', examples: 'Berries, citrus, raisins', description: 'Bright, jammy or dried-fruit notes, from citrus to dark berries.', colour: '#b97077' },
  { name: 'Cocoa', examples: 'Chocolate, cocoa powder, brownie', description: 'The familiar heart of chocolate, from cocoa powder to rich brownie.', colour: '#654033' }
];

export const flavourByName = name => FLAVOURS.find(item => item.name === name);

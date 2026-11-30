import { createFlavourWheel } from './wheel.js';

const data = JSON.parse(document.querySelector('#review-data').textContent);
document.querySelector('#detail-wheel')?.append(createFlavourWheel({
  intensities: data.flavours,
  primary: data.primaryFlavour,
  secondary: data.secondaryFlavour,
  size: 260
}));

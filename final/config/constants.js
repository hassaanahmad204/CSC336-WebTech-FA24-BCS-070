// Personal numbers derived from Registration No. FA24-BCS-070 (N = 70)
const ROLL_N = 70;
const SEED_COUNT_P = (ROLL_N % 5) + 8; // 8
const MAX_CART_QTY_Q = (ROLL_N % 5) + 3; // 3
const FREE_SHIPPING_THRESHOLD_T = ROLL_N * 100; // 7000
const STANDARD_SHIPPING_FEE = 200;

module.exports = {
  ROLL_N,
  SEED_COUNT_P,
  MAX_CART_QTY_Q,
  FREE_SHIPPING_THRESHOLD_T,
  STANDARD_SHIPPING_FEE,
};

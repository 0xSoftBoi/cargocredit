// Keccak-256 (Ethereum variant) built on the keccak-f[1600] permutation.
// Noir 1.0 stdlib exposes only `keccakf1600`, so the sponge is built here.
// Rate = 1088 bits (136 bytes), pad10*1, little-endian lanes.

use std::hash::keccakf1600;

global RATE_BYTES: u32 = 136;

pub fn keccak256<let N: u32>(input: [u8; N]) -> [u8; 32] {
    let mut state: [u64; 25] = [0; 25];
    let mut pos: u32 = 0;

    for _i in 0..N {
        let i = _i as u32;
        let lane: u32 = pos / 8;
        let shift: u64 = 8 * (pos % 8) as u64;
        state[lane] ^= (input[i] as u64) << shift;
        pos += 1;
        if pos == RATE_BYTES {
            state = keccakf1600(state);
            pos = 0;
        }
    }

    // pad10*1: 0x01 at the next byte, 0x80 OR-ed into the last byte of the block.
    // (If pos == 135 both land in the same byte -> 0x81, which is correct.)
    let lane: u32 = pos / 8;
    let shift: u64 = 8 * (pos % 8) as u64;
    state[lane] ^= (0x01 as u64) << shift;
    state[16] ^= (0x80 as u64) << 56; // byte 135 of the block
    state = keccakf1600(state);

    // Squeeze 32 bytes, little-endian lanes.
    let mut out = [0 as u8; 32];
    for _i in 0..32 {
        let i = _i as u32;
        let lane2: u32 = i / 8;
        let shift2: u64 = 8 * (i % 8) as u64;
        out[i] = ((state[lane2] >> shift2) & 0xff) as u8;
    }
    out
}

#[test]
fn test_keccak_empty() {
    // keccak256("") = c5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470
    let h = keccak256([]);
    assert(h[0] == 0xc5);
    assert(h[1] == 0xd2);
    assert(h[31] == 0x70);
}

#[test]
fn test_keccak_assay() {
    // keccak256("assay") = 5fe79d20d50865231f6c8d0ae782aa59ad7490fb819f1277ea53a3c66bc741cd
    let h = keccak256([0x61, 0x73, 0x73, 0x61, 0x79]);
    assert(h[0] == 0x5f);
    assert(h[1] == 0xe7);
    assert(h[31] == 0xcd);
}

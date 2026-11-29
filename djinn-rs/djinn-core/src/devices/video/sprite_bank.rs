pub const BANK_SIZE: usize = 16;
pub const CELL_SIZE: usize = 8;
pub const BANK_PIXEL_LENGTH: usize = BANK_SIZE * BANK_SIZE * CELL_SIZE * CELL_SIZE;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct SpriteBank {
    pixels: [u8; BANK_PIXEL_LENGTH],
}

impl From<&[u8; BANK_PIXEL_LENGTH]> for SpriteBank {
    fn from(bytes: &[u8; BANK_PIXEL_LENGTH]) -> Self {
        Self { pixels: *bytes }
    }
}

impl Default for SpriteBank {
    fn default() -> Self {
        Self {
            pixels: [0; BANK_PIXEL_LENGTH],
        }
    }
}

impl SpriteBank {
    pub fn as_bytes(&self) -> &[u8] {
        &self.pixels
    }

    pub fn set_bytes(&mut self, bytes: &[u8; BANK_PIXEL_LENGTH]) {
        self.pixels.copy_from_slice(bytes);
    }
}

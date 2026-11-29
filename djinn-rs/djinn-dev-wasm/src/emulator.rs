use wasm_bindgen::prelude::*;

use djinn_core::cart::Rom;
use djinn_core::devices::{
    DeviceSet, SpriteBank, VIDEO_HEIGHT, VIDEO_WIDTH, console::ConsoleDevice, video::VideoDevice,
};
use djinn_core::vm::{Devices, Machine, memory::Globals, memory::Locals};

use crate::error::DjinnError;

const DISPLAY_BYTES_PER_PIXEL: usize = 4;
const DISPLAY_LEN: usize = VIDEO_WIDTH * VIDEO_HEIGHT * DISPLAY_BYTES_PER_PIXEL;

static mut DISPLAY_BUFFER: [u8; DISPLAY_LEN] = [0; DISPLAY_LEN];

#[wasm_bindgen]
pub struct Emulator {
    title: String,
    vm: Machine<DeviceSet, Rom, Locals, Globals>,
    palette: [(u8, u8, u8); 16],
}

impl Emulator {
    pub fn new(cart: djinnc::Cartridge, palette: [u32; 16]) -> Self {
        let mut video = VideoDevice::new();
        video.set_sprites(SpriteBank::from(cart.memory()));

        Self {
            title: cart.title().to_string(),
            vm: Machine::new(
                DeviceSet::new(video, ConsoleDevice::default()),
                cart.rom().clone(),
                Locals::new(),
                Globals::new(),
            ),
            palette: palette.map(|c| {
                let [_, r, g, b] = c.to_be_bytes();
                (r, g, b)
            }),
        }
    }

    fn update_display_buffer(&self) {
        let video_buffer = self.vm.devices().video_buffer();
        for (i, pixel) in video_buffer.iter().enumerate() {
            let (r, g, b) = self.palette[*pixel as usize];
            let offset = i * 4;
            unsafe {
                DISPLAY_BUFFER[offset] = r;
                DISPLAY_BUFFER[offset + 1] = g;
                DISPLAY_BUFFER[offset + 2] = b;
                DISPLAY_BUFFER[offset + 3] = 0xff;
            }
        }
    }
}

#[wasm_bindgen]
impl Emulator {
    #[wasm_bindgen]
    pub fn tick(&mut self) -> Result<bool, DjinnError> {
        let shall_halt = self
            .vm
            .tick()
            .map_err(|e| DjinnError::new(e.location().into(), e.to_string()))?;
        self.update_display_buffer();

        Ok(shall_halt)
    }

    #[wasm_bindgen(getter)]
    pub fn memory() -> JsValue {
        wasm_bindgen::memory()
    }

    // NOTE: WebAssembly is a single-threaded environment, so a static mutable
    // reference is OK.
    #[wasm_bindgen(getter, js_name = "displayBuffer")]
    #[allow(static_mut_refs)]
    pub fn display_buffer(&self) -> *const u8 {
        unsafe { DISPLAY_BUFFER.as_ptr() }
    }

    #[wasm_bindgen(getter)]
    pub fn stdout(&self) -> Vec<String> {
        self.vm.devices().stdout().to_owned()
    }
}

#[wasm_bindgen]
impl Emulator {
    #[wasm_bindgen(getter)]
    pub fn title(&self) -> String {
        self.title.to_owned()
    }
}

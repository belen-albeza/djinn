mod asm;

pub use asm::AssemblerError;
pub use djinn_core::asm::Location;
pub use djinn_core::cart::{Cartridge, MEMORY_SIZE};

pub fn bundle(
    title: &str,
    source_code: &str,
    memory: &[u8; MEMORY_SIZE],
) -> Result<Cartridge, AssemblerError> {
    let rom = asm::compile(source_code)?;
    Ok(Cartridge::new(title, rom, *memory))
}

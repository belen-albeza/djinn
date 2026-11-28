mod analyzer;
mod error;
mod lexer;
mod parser;
mod token;

use analyzer::Analyzer;
use djinn_core::asm::{
    BUILTIN_LOCALS, Instruction, Location, Number, Opcode, ProcessDefinition, ProcessType, Value,
};
use djinn_core::cart::Rom;
pub use error::{AssemblerError, Result};
use lexer::Lexer;
use parser::{Parser, ProcessNode};

impl From<ProcessNode> for ProcessDefinition {
    fn from(process: ProcessNode) -> Self {
        ProcessDefinition::new(
            process.process_type,
            process
                .instructions
                .into_iter()
                .map(|statement| Instruction::new(statement.raw_opcode, statement.location))
                .collect(),
            process.args,
        )
    }
}

pub fn compile(source_code: &str) -> Result<Rom> {
    let mut lexer = Lexer::new(source_code);
    let mut parser = Parser::new();
    let mut analyzer = Analyzer::new();

    let mut processes: Vec<ProcessNode> = vec![];

    // first pass to parse processes
    while let Some(process) = parser.parse_process(&mut lexer, &mut analyzer)? {
        processes.push(process);
    }

    // second pass to resolve process references and extra checks
    analyzer.check_main_process_exists(lexer.current_location())?;
    for process in &mut processes {
        analyzer.resolve_process_refs(&mut process.instructions)?;
        analyzer.resolve_labels(&process.name, &mut process.instructions)?;
    }

    let rom = processes
        .into_iter()
        .map(|process| (process.process_type, process.into()))
        .collect();
    Ok(Rom::new(rom))
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashMap;

    #[test]
    fn test_returns_no_main_process_error() {
        let res = compile("");
        assert_eq!(
            res,
            Err(AssemblerError::MainProcessNotFound(Location {
                line: 1,
                column: 1
            }))
        );
    }

    #[test]
    fn test_returns_rom_with_all_processes() {
        let res = compile("~foo:\nnoop\n~main:\nnoop\n~bar:\nnoop");
        assert_eq!(
            res,
            Ok(Rom::new(HashMap::from([
                (
                    ProcessType(2),
                    ProcessDefinition::new(
                        ProcessType(2),
                        vec![Instruction::new(
                            Opcode::NoOp,
                            Location { line: 2, column: 1 }
                        )],
                        vec![],
                    )
                ),
                (
                    ProcessType(1),
                    ProcessDefinition::new(
                        ProcessType(1),
                        vec![Instruction::new(
                            Opcode::NoOp,
                            Location { line: 4, column: 1 }
                        )],
                        vec![],
                    )
                ),
                (
                    ProcessType(3),
                    ProcessDefinition::new(
                        ProcessType(3),
                        vec![Instruction::new(
                            Opcode::NoOp,
                            Location { line: 6, column: 1 }
                        )],
                        vec![],
                    )
                ),
            ])))
        );
    }

    #[test]
    fn test_resolves_forward_spawn_references() {
        let res = compile("~main:\nspwn ~foo\n~foo:\nnoop");
        assert_eq!(
            res,
            Ok(Rom::new(HashMap::from([
                (
                    ProcessType(1),
                    ProcessDefinition::new(
                        ProcessType(1),
                        vec![Instruction::new(
                            Opcode::Spawn(ProcessType(2)),
                            Location { line: 2, column: 1 }
                        )],
                        vec![]
                    ),
                ),
                (
                    ProcessType(2),
                    ProcessDefinition::new(
                        ProcessType(2),
                        vec![Instruction::new(
                            Opcode::NoOp,
                            Location { line: 4, column: 1 }
                        )],
                        vec![]
                    )
                )
            ])))
        );
    }

    #[test]
    fn test_resolve_label_references() {
        let res = compile("~main:\njmp @label\n@label:");

        assert_eq!(
            res,
            Ok(Rom::new(HashMap::from([(
                ProcessType(1),
                ProcessDefinition::new(
                    ProcessType(1),
                    vec![Instruction::new(
                        Opcode::Jump(1),
                        Location { line: 2, column: 1 }
                    )],
                    vec![]
                )
            )])))
        );
    }

    #[test]
    fn test_resolve_label_references_in_non_main_process() {
        let res = compile("~main:\nnoop\n~foo:\njmp @label\n@label:");
        assert_eq!(
            res,
            Ok(Rom::new(HashMap::from([
                (
                    ProcessType(1),
                    ProcessDefinition::new(
                        ProcessType(1),
                        vec![Instruction::new(
                            Opcode::NoOp,
                            Location { line: 2, column: 1 }
                        )],
                        vec![]
                    )
                ),
                (
                    ProcessType(2),
                    ProcessDefinition::new(
                        ProcessType(2),
                        vec![Instruction::new(
                            Opcode::Jump(1),
                            Location { line: 4, column: 1 }
                        )],
                        vec![]
                    )
                )
            ])))
        );
    }

    #[test]
    fn test_resolve_label_references_returns_unknown_label_error() {
        let res = compile("~main:\njmp @label");
        assert_eq!(
            res,
            Err(AssemblerError::UnknownLabel(
                Location { line: 2, column: 1 },
                "label".to_string()
            ))
        );
    }
}

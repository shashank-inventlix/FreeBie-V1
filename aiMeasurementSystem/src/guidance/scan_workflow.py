from enum import Enum
from .instruction_codes import InstructionCode

class ScanState(str, Enum):
    INIT = "INIT"
    FRONT_CAPTURE = "FRONT_CAPTURE"
    LEFT_CAPTURE = "LEFT_CAPTURE"
    RIGHT_CAPTURE = "RIGHT_CAPTURE"
    DONE = "DONE"

class ScanWorkflow:
    def __init__(self):
        self.current_state = ScanState.INIT

    def get_next_instruction(self) -> InstructionCode:
        if self.current_state == ScanState.INIT:
            return InstructionCode.STAND_STRAIGHT
        elif self.current_state == ScanState.FRONT_CAPTURE:
            return InstructionCode.TURN_LEFT
        elif self.current_state == ScanState.LEFT_CAPTURE:
            return InstructionCode.TURN_RIGHT
        elif self.current_state == ScanState.RIGHT_CAPTURE:
            return InstructionCode.SCAN_COMPLETE
        return InstructionCode.SCAN_COMPLETE

    def advance_state(self):
        if self.current_state == ScanState.INIT:
            self.current_state = ScanState.FRONT_CAPTURE
        elif self.current_state == ScanState.FRONT_CAPTURE:
            self.current_state = ScanState.LEFT_CAPTURE
        elif self.current_state == ScanState.LEFT_CAPTURE:
            self.current_state = ScanState.RIGHT_CAPTURE
        elif self.current_state == ScanState.RIGHT_CAPTURE:
            self.current_state = ScanState.DONE

    def reset(self):
        self.current_state = ScanState.INIT

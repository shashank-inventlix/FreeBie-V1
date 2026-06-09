from .scan_workflow import ScanWorkflow
from .pose_validator import PoseValidator
from .instruction_codes import InstructionCode
from typing import Any, Tuple

class InstructionEngine:
    def __init__(self):
        self.workflow = ScanWorkflow()
        self.validator = PoseValidator()

    def process_frame(self, landmarks: Any) -> Tuple[InstructionCode, str]:
        """
        Processes the current frame's landmarks and decides on the next instruction.
        """
        if self.workflow.current_state == ScanWorkflow().current_state.DONE:
            return InstructionCode.SCAN_COMPLETE, "DONE"

        # Validate the pose for the current expected state
        correction = self.validator.validate_pose(landmarks, self.workflow.current_state.value)
        
        if correction:
            return correction, self.workflow.current_state.value
            
        # If pose is valid, we can capture and advance
        # (Assuming the caller handles actual capturing)
        self.workflow.advance_state()
        next_instruction = self.workflow.get_next_instruction()
        
        return next_instruction, self.workflow.current_state.value

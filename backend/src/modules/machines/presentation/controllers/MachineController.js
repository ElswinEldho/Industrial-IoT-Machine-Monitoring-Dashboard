import { successResponse, HttpStatus } from '../../../../core/index.js';

export class MachineController {
  constructor({ getAllMachinesUseCase, getMachineByIdUseCase, updateMachineStatusUseCase }) {
    this.getAllMachinesUseCase = getAllMachinesUseCase;
    this.getMachineByIdUseCase = getMachineByIdUseCase;
    this.updateMachineStatusUseCase = updateMachineStatusUseCase;
  }

  getAll = async (_req, res, next) => {
    try {
      const machines = await this.getAllMachinesUseCase.execute();
      return successResponse(res, {
        statusCode: HttpStatus.OK,
        message: 'Machines retrieved successfully',
        data: machines,
      });
    } catch (err) {
      return next(err);
    }
  };

  getById = async (req, res, next) => {
    try {
      const machine = await this.getMachineByIdUseCase.execute(req.params.id);
      return successResponse(res, {
        statusCode: HttpStatus.OK,
        message: 'Machine retrieved successfully',
        data: machine,
      });
    } catch (err) {
      return next(err);
    }
  };

  updateStatus = async (req, res, next) => {
    try {
      const machine = await this.updateMachineStatusUseCase.execute(req.params.id, req.body.status);
      return successResponse(res, {
        statusCode: HttpStatus.OK,
        message: 'Machine status updated successfully',
        data: machine,
      });
    } catch (err) {
      return next(err);
    }
  };
}

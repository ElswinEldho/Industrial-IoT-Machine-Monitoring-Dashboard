import { successResponse, HttpStatus } from '../../../../core/index.js';

export class MachineController {
  constructor({
    getAllMachinesUseCase,
    getMachineByIdUseCase,
    createMachineUseCase,
    updateMachineUseCase,
    updateMachineStatusUseCase,
    acknowledgeMachineFaultUseCase,
    deleteMachineUseCase,
  }) {
    this.getAllMachinesUseCase = getAllMachinesUseCase;
    this.getMachineByIdUseCase = getMachineByIdUseCase;
    this.createMachineUseCase = createMachineUseCase;
    this.updateMachineUseCase = updateMachineUseCase;
    this.updateMachineStatusUseCase = updateMachineStatusUseCase;
    this.acknowledgeMachineFaultUseCase = acknowledgeMachineFaultUseCase;
    this.deleteMachineUseCase = deleteMachineUseCase;
  }

  getAll = async (req, res, next) => {
    try {
      const machines = await this.getAllMachinesUseCase.execute({
        floorId: req.query.floorId,
        status: req.query.status,
      });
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

  create = async (req, res, next) => {
    try {
      const machine = await this.createMachineUseCase.execute(req.body);
      return successResponse(res, {
        statusCode: HttpStatus.CREATED,
        message: 'Machine created successfully',
        data: machine,
      });
    } catch (err) {
      return next(err);
    }
  };

  update = async (req, res, next) => {
    try {
      const machine = await this.updateMachineUseCase.execute(req.params.id, req.body);
      return successResponse(res, {
        statusCode: HttpStatus.OK,
        message: 'Machine updated successfully',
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

  acknowledgeFault = async (req, res, next) => {
    try {
      const machine = await this.acknowledgeMachineFaultUseCase.execute(req.params.id);
      return successResponse(res, {
        statusCode: HttpStatus.OK,
        message: 'Machine fault acknowledged successfully',
        data: machine,
      });
    } catch (err) {
      return next(err);
    }
  };

  remove = async (req, res, next) => {
    try {
      const result = await this.deleteMachineUseCase.execute(req.params.id);
      return successResponse(res, {
        statusCode: HttpStatus.OK,
        message: 'Machine deleted successfully',
        data: result,
      });
    } catch (err) {
      return next(err);
    }
  };
}

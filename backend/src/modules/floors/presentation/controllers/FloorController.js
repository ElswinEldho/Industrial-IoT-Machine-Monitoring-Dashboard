import { successResponse, HttpStatus } from '../../../../core/index.js';

export class FloorController {
  constructor({
    createFloorUseCase,
    getAllFloorsUseCase,
    getFloorByIdUseCase,
    updateFloorUseCase,
    deleteFloorUseCase,
  }) {
    this.createFloorUseCase = createFloorUseCase;
    this.getAllFloorsUseCase = getAllFloorsUseCase;
    this.getFloorByIdUseCase = getFloorByIdUseCase;
    this.updateFloorUseCase = updateFloorUseCase;
    this.deleteFloorUseCase = deleteFloorUseCase;
  }

  getAll = async (_req, res, next) => {
    try {
      const floors = await this.getAllFloorsUseCase.execute();
      return successResponse(res, {
        statusCode: HttpStatus.OK,
        message: 'Floors retrieved successfully',
        data: floors,
      });
    } catch (err) {
      return next(err);
    }
  };

  getById = async (req, res, next) => {
    try {
      const floor = await this.getFloorByIdUseCase.execute(req.params.id);
      return successResponse(res, {
        statusCode: HttpStatus.OK,
        message: 'Floor retrieved successfully',
        data: floor,
      });
    } catch (err) {
      return next(err);
    }
  };

  create = async (req, res, next) => {
    try {
      const floor = await this.createFloorUseCase.execute(req.body);
      return successResponse(res, {
        statusCode: HttpStatus.CREATED,
        message: 'Floor created successfully',
        data: floor,
      });
    } catch (err) {
      return next(err);
    }
  };

  update = async (req, res, next) => {
    try {
      const floor = await this.updateFloorUseCase.execute(req.params.id, req.body);
      return successResponse(res, {
        statusCode: HttpStatus.OK,
        message: 'Floor updated successfully',
        data: floor,
      });
    } catch (err) {
      return next(err);
    }
  };

  remove = async (req, res, next) => {
    try {
      const result = await this.deleteFloorUseCase.execute(req.params.id);
      return successResponse(res, {
        statusCode: HttpStatus.OK,
        message: 'Floor deleted successfully',
        data: result,
      });
    } catch (err) {
      return next(err);
    }
  };
}

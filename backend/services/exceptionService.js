import * as exceptionRepository from '../repositories/exceptionRepository.js';
import * as auditLogService from './auditLogService.js';

export class ValidationError extends Error {
  constructor(message = 'Validation error') {
    super(message);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends Error {
  constructor(message = 'Resource not found') {
    super(message);
    this.name = 'NotFoundError';
  }
}

export async function listExceptions(filter) {
  try {
    return await exceptionRepository.listExceptions(filter);
  } catch (error) {
    throw new Error(`Failed to list exceptions: ${error.message}`);
  }
}

export async function resolveException(id, action, justificationText, reviewerId) {
  try {
    const exception = await exceptionRepository.getExceptionById(id);
    if (!exception) {
      throw new NotFoundError(`Exception with id ${id} not found`);
    }

    if (exception.state !== 'pending') {
      throw new ValidationError(
        `Cannot transition exception from state '${exception.state}'. Only 'pending' exceptions can be resolved.`,
      );
    }

    const validActions = ['approve', 'override', 'reject'];
    if (!validActions.includes(action)) {
      throw new ValidationError(
        `Invalid action '${action}'. Must be one of: ${validActions.join(', ')}`,
      );
    }

    if (action === 'override' && (!justificationText || justificationText.trim() === '')) {
      throw new ValidationError(
        'Justification text is required when overriding an exception.',
      );
    }

    const stateMap = {
      approve: 'approved',
      override: 'overridden',
      reject: 'rejected',
    };

    const newState = stateMap[action];

    const updated = await exceptionRepository.updateException(id, {
      state: newState,
      justificationText: justificationText || null,
      reviewerId,
    });

    await auditLogService.logAction(reviewerId, action.toUpperCase(), 'ExceptionRecord', id);

    return updated;
  } catch (error) {
    if (error instanceof ValidationError || error instanceof NotFoundError) {
      throw error;
    }
    throw new Error(`Failed to resolve exception: ${error.message}`);
  }
}

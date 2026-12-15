import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from '@nestjs/common';
import { mongo } from 'mongoose';

@Catch(mongo.MongoServerError)
export class MongoDuplicateKeyFilter implements ExceptionFilter {
  catch(err: mongo.MongoServerError, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse();
    if (err.code === 11000) {
      const fields = Object.keys(err.keyPattern ?? {}).join(', ');
      return res.status(HttpStatus.CONFLICT).json({
        statusCode: 409,
        message: `Duplicate value for: ${fields}`,
        error: 'Conflict',
      });
    }
    return res.status(500).json({ statusCode: 500, message: 'Database error' });
  }
}

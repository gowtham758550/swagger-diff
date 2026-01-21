
import { NextResponse } from 'next/server';
import SwaggerParser from '@apidevtools/swagger-parser';
import { OpenAPI } from 'openapi-types';
import _ from 'lodash';

// Define types for our comparison result
interface EndpointDiff {
  method: string;
  path: string;
  summary?: string;
  reason?: string;
  diffs?: string[];
}

export interface DiffResult {
  added: EndpointDiff[];
  removed: EndpointDiff[];
  modified: EndpointDiff[];
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { oldSource, newSource } = body;

    if (!oldSource || !newSource) {
      return NextResponse.json({ error: 'Both oldSource and newSource are required' }, { status: 400 });
    }

    // Helper to parse or fetch swagger
    const parseSwagger = async (source: string | object) => {
      try {
        // SwaggerParser.dereference works with objects or URLs
        return await SwaggerParser.dereference(source as any);
      } catch (err: any) {
        throw new Error(`Failed to parse Swagger: ${err.message}`);
      }
    };

    const [oldSpec, newSpec] = await Promise.all([
      parseSwagger(oldSource),
      parseSwagger(newSource)
    ]);

    const result = compareSpecs(oldSpec as OpenAPI.Document, newSpec as OpenAPI.Document);
    return NextResponse.json(result);

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

function compareSpecs(oldSpec: OpenAPI.Document, newSpec: OpenAPI.Document): DiffResult {
  const result: DiffResult = {
    added: [],
    removed: [],
    modified: []
  };

  const oldPaths = (oldSpec.paths || {}) as Record<string, any>;
  const newPaths = (newSpec.paths || {}) as Record<string, any>;

  // Check for Added and Modified
  Object.keys(newPaths).forEach(path => {
    Object.keys(newPaths[path]).forEach(method => {
      if (['parameters', 'summary', 'description'].includes(method)) return; // Skip non-method keys

      if (!oldPaths[path] || !oldPaths[path][method]) {
        // ADDED
        result.added.push({
            method: method.toUpperCase(),
            path,
            summary: newPaths[path][method].summary
        });
      } else {
        // MODIFIED check
        const oldOp = oldPaths[path][method];
        const newOp = newPaths[path][method];
        
        // Simple Deep Equal check for now, can be improved to be more granular
        // We compare parameters and requestBody/responses
        const changes: string[] = [];
        
        if (!_.isEqual(oldOp.parameters, newOp.parameters)) {
             changes.push('Parameters changed');
        }
        if (!_.isEqual(oldOp.requestBody, newOp.requestBody)) {
             changes.push('Request Body changed');
        }
        if (!_.isEqual(oldOp.responses, newOp.responses)) {
            changes.push('Responses changed');
        }

        if (changes.length > 0) {
            result.modified.push({
                method: method.toUpperCase(),
                path,
                summary: newOp.summary,
                diffs: changes
            });
        }
      }
    });
  });

  // Check for Removed
  Object.keys(oldPaths).forEach(path => {
    Object.keys(oldPaths[path]).forEach(method => {
        if (['parameters', 'summary', 'description'].includes(method)) return;
        
        if (!newPaths[path] || !newPaths[path][method]) {
            result.removed.push({
                method: method.toUpperCase(),
                path,
                summary: oldPaths[path][method].summary
            });
        }
    });
  });

  return result;
}

import { z } from "zod";

export const MODEL = "claude-sonnet-4-6";
export const EVAL_MODEL = "claude-sonnet-4-6";
export const MAX_REPAIRS = 2;
export const TEMPERATURE = 0;

// TODO: fill in real pricing when billing matters
export const PRICING = {
  input_per_million: 0,
  output_per_million: 0,
};

export const PLAN_TOOL_NAME = "generate_plan";

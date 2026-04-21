# Delivery Pack Migration Guide

## Goal
Use workflow-state + patch plans as the primary source of truth.

## Do not
- derive backend repo targets from legacy generated file names
- invent service-relative paths

## Do
- read backend patch plan for backend targets
- read frontend delivery for front targets
- keep template override files as review-first by default

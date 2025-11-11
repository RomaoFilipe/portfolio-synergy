import { z } from "zod";


export const ProjectSchema = z.object({
title: z.string().min(3),
slug: z.string().min(3).regex(/^[a-z0-9-]+$/),
type: z.enum(["art","design","video","3d","code","other"]),
summary: z.string().optional(),
content_md: z.string().optional(),
visibility: z.enum(["public","unlisted","private"]).default("public"),
tags: z.array(z.string()).default([]),
authors: z.array(z.string()).default([]),
meta: z.record(z.any()).optional(),
});


export const TagSchema = z.object({ name: z.string().min(2), color: z.string().optional() });
export const AuthorSchema = z.object({ display_name: z.string().min(2), email: z.string().email().optional() });

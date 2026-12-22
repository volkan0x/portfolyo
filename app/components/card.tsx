"use client";
import { PropsWithChildren } from "react";

export const Card: React.FC<PropsWithChildren> = ({ children }) => {
	return (
		<div
			className="relative overflow-hidden rounded-xl border border-zinc-600"
		>
			{children}
		</div>
	);
};

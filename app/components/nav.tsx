"use client";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";

type NavigationProps = {
	hideSectionLinks?: boolean;
};

export const Navigation: React.FC<NavigationProps> = ({
	hideSectionLinks = false,
}) => {
	const ref = useRef<HTMLElement>(null);
	const [isIntersecting, setIntersecting] = useState(true);

	useEffect(() => {
		if (!ref.current) return;
		const observer = new IntersectionObserver(([entry]) =>
			setIntersecting(entry.isIntersecting),
		);

		observer.observe(ref.current);
		return () => observer.disconnect();
	}, []);

	return (
		<header ref={ref}>
			<div
				className={`fixed inset-x-0 top-0 z-50 backdrop-blur  duration-200 border-b  ${
					isIntersecting
						? "bg-zinc-900/0 border-transparent"
						: "bg-zinc-900/500  border-zinc-800 "
				}`}
			>
				<div
					className={`container mx-auto flex items-center px-4 py-6 sm:px-6 ${
						hideSectionLinks
							? ""
							: "flex-row-reverse justify-between gap-2 pr-[150px] sm:pr-48"
					}`}
				>
					{!hideSectionLinks && (
						<div className="flex justify-between gap-3 text-sm sm:gap-8 sm:text-base">
							<Link
								href="/projects"
								className="duration-200 text-zinc-400 hover:text-zinc-100"
							>
								Projects
							</Link>
							<Link
								href="/contact"
								className="duration-200 text-zinc-400 hover:text-zinc-100"
							>
								Contact
							</Link>
						</div>
					)}

					<Link
						href="/"
						className="duration-200 text-zinc-300 hover:text-zinc-100"
					>
						<ArrowLeft className="w-6 h-6 " />
					</Link>
				</div>
			</div>
		</header>
	);
};

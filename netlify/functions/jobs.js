
/* ==========================================
   CareerForge - Job Vacancies API
   File: netlify/functions/jobs.js
========================================== */

exports.handler = async function (event) {
    const headers = {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
    };

    // Only GET requests are supported.
    if (event.httpMethod !== "GET") {
        return {
            statusCode: 405,
            headers: {
                ...headers,
                Allow: "GET"
            },
            body: JSON.stringify({
                success: false,
                error: "Method not allowed. Use GET."
            })
        };
    }

    try {
        const params = event.queryStringParameters || {};

        const query = String(
            params.query || "software developer"
        ).trim();

        const location = String(
            params.location || "India"
        ).trim();

        const jobType = String(
            params.job_type || params.jobType || ""
        ).trim();

        const parsedPages = Number.parseInt(
            params.num_pages || "1",
            10
        );

        const numPages = Number.isFinite(parsedPages)
            ? Math.min(20, Math.max(1, parsedPages))
            : 1;

        const apiKey = process.env.RAPIDAPI_KEY;

        if (!apiKey || !apiKey.trim()) {
            console.error("RAPIDAPI_KEY is missing.");

            return {
                statusCode: 500,
                headers,
                body: JSON.stringify({
                    success: false,
                    error: "RAPIDAPI_KEY is missing. Check your .env file."
                })
            };
        }

        let searchQuery = query
            ? `${query} jobs in ${location}`
            : `jobs in ${location}`;

        if (jobType) {
            searchQuery += ` ${jobType}`;
        }

        const url = new URL(
            "https://jsearch.p.rapidapi.com/search-v2"
        );

        url.searchParams.set("query", searchQuery);
        url.searchParams.set("num_pages", String(numPages));
        url.searchParams.set("country", "in");
        url.searchParams.set("date_posted", "all");

        const response = await fetch(url.toString(), {
            method: "GET",
            headers: {
                "X-RapidAPI-Key": apiKey,
                "X-RapidAPI-Host": "jsearch.p.rapidapi.com"
            }
        });

        const responseText = await response.text();

        let data;

        try {
            data = responseText
                ? JSON.parse(responseText)
                : {};
        } catch (parseError) {
            console.error(
                "JSearch returned invalid JSON. HTTP:",
                response.status
            );

            return {
                statusCode: 502,
                headers,
                body: JSON.stringify({
                    success: false,
                    error: "The job provider returned an invalid response.",
                    providerStatus: response.status
                })
            };
        }

        // Handle errors returned by RapidAPI/JSearch.
        if (!response.ok) {
            console.error(
                "JSearch API error:",
                response.status,
                data.message || data.error || "Unknown error"
            );

            let errorMessage =
                "Unable to retrieve vacancies from the job provider.";

            if (
                response.status === 401 ||
                response.status === 403
            ) {
                errorMessage =
                    "The API key or subscription was rejected. Check your RapidAPI access.";
            } else if (response.status === 429) {
                errorMessage =
                    "The live job API usage limit may have been reached. Check your RapidAPI quota and try again after it resets.";
            } else if (response.status === 404) {
                errorMessage =
                    "The JSearch endpoint was not found. Check your API endpoint.";
            }

            return {
                statusCode: response.status === 429 ? 429 : 502,
                headers,
                body: JSON.stringify({
                    success: false,
                    error: errorMessage,
                    providerStatus: response.status
                })
            };
        }

        // Extract job results.
        let jobs = [];

        if (Array.isArray(data.data)) {
            jobs = data.data;
        } else if (
            data.data &&
            Array.isArray(data.data.jobs)
        ) {
            jobs = data.data.jobs;
        } else if (Array.isArray(data.jobs)) {
            jobs = data.jobs;
        } else if (Array.isArray(data.results)) {
            jobs = data.results;
        }

        // Format jobs for the CareerForge frontend.
        const formattedJobs = jobs.map(function (job) {
            const city = job.job_city || "";
            const state = job.job_state || "";
            const country = job.job_country || "";

            const locationText = [
                city,
                state,
                country
            ].filter(Boolean).join(", ");

            let postedDate =
                job.job_posted_at_datetime_utc ||
                job.job_posted_at_datetime ||
                null;

            if (
                !postedDate &&
                job.job_posted_at_timestamp
            ) {
                const timestamp = Number(
                    job.job_posted_at_timestamp
                );

                if (Number.isFinite(timestamp)) {
                    const milliseconds =
                        timestamp < 1e12
                            ? timestamp * 1000
                            : timestamp;

                    const date = new Date(milliseconds);

                    if (!Number.isNaN(date.getTime())) {
                        postedDate = date.toISOString();
                    }
                }
            }

            return {
                job_id: job.job_id || "",

                employer_name:
                    job.employer_name ||
                    "Company not specified",

                employer_logo:
                    job.employer_logo || "",

                job_title:
                    job.job_title ||
                    "Job title not specified",

                job_description:
                    job.job_description || "",

                job_city: city,
                job_state: state,
                job_country: country,

                job_employment_type:
                    job.job_employment_type || "",

                job_apply_link:
                    job.job_apply_link || "",

                job_posted_at_datetime_utc: postedDate,

                job_posted_at_timestamp:
                    job.job_posted_at_timestamp || null,

                job_min_salary:
                    job.job_min_salary ?? null,

                job_max_salary:
                    job.job_max_salary ?? null,

                job_salary_currency:
                    job.job_salary_currency || "",

                job_salary_period:
                    job.job_salary_period || "",

                job_is_remote:
                    Boolean(job.job_is_remote),

                job_publisher:
                    job.job_publisher || "",

                job_highlights:
                    job.job_highlights || {},

                job_required_skills:
                    job.job_required_skills || [],

                // Fields used by the frontend.
                title:
                    job.job_title ||
                    "Job title not specified",

                company_name:
                    job.employer_name ||
                    "Company not specified",

                company_logo:
                    job.employer_logo || "",

                location:
                    locationText || location,

                description:
                    job.job_description || "",

                employment_type:
                    job.job_employment_type || "",

                job_posted_at_datetime: postedDate,
                job_posted_at: postedDate,
                posted_at: postedDate,

                apply_url:
                    job.job_apply_link || "",

                remote:
                    Boolean(job.job_is_remote),

                publisher:
                    job.job_publisher || ""
            };
        });

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                success: true,
                count: formattedJobs.length,
                requestedPages: numPages,
                query: query,
                location: location,
                jobs: formattedJobs
            })
        };

    } catch (error) {
        console.error(
            "CareerForge Jobs Function Error:",
            error && (error.stack || error.message)
                ? (error.stack || error.message)
                : error
        );

        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({
                success: false,
                error: "Server error while fetching job vacancies."
            })
        };
    }
};

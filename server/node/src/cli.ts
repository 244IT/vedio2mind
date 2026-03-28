import yargs from "yargs"
import {hideBin} from "yargs/helpers"
import {Bili2MindPipeline} from "./services/pipeline"
import {logger} from "./utils/logger"
import {videoConfig} from "./config"

export const runCli = () => {
  yargs(hideBin(process.argv))
    .command(
      "$0 [url]",
      "Process a video URL to mindmap",
      (yargs) => {
        return yargs.positional("url", {
          describe: "Video URL to process (can be set via VIDEO_URL env)",
          type: "string",
          demandOption: false,
        })
      },
      async (argv) => {
        let url = argv.url as string | undefined

        if (!url) {
          url = videoConfig.url
        }

        if (!url) {
          console.error("Error: No video URL provided.")
          console.error(
            "Please provide a URL as argument or set VIDEO_URL in .env file.",
          )
          process.exit(1)
        }

        logger.info(`Starting CLI process for URL: ${url}`)

        const pipeline = new Bili2MindPipeline()
        const result = await pipeline.run(url)

        if (result.status === "success" || result.status === "skipped_all") {
          console.log(`Success! Final output: ${result.finalPath}`)
          process.exit(0)
        } else {
          console.error(`Failed: ${result.error}`)
          process.exit(1)
        }
      },
    )
    .help()
    .parse()
}

if (require.main === module) {
  runCli()
}

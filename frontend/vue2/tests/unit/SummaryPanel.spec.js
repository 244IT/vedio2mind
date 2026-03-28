import {mount} from "@vue/test-utils"
import SummaryPanel from "../../src/components/SummaryPanel.vue"

describe("SummaryPanel", () => {
  it("renders summary content and key points", () => {
    const wrapper = mount(SummaryPanel, {
      propsData: {
        data: {
          title: "测试标题",
          duration: "03:12",
          tags: ["A", "B"],
          summary: "内容摘要",
          keyPoints: ["要点一", "要点二"],
        },
      },
    })

    expect(wrapper.text()).toContain("测试标题")
    expect(wrapper.text()).toContain("内容摘要")
    expect(wrapper.text()).toContain("要点一")
  })
})

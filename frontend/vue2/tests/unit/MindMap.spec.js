import {mount} from "@vue/test-utils"
import MindMap from "../../src/components/MindMap.vue"

describe("MindMap", () => {
  it("renders nodes based on data", () => {
    const data = {
      id: "root",
      label: "Root",
      children: [
        {id: "a", label: "A", children: [{id: "a1", label: "A1"}]},
        {id: "b", label: "B", children: [{id: "b1", label: "B1"}]},
      ],
    }

    const wrapper = mount(MindMap, {
      propsData: {data},
    })

    expect(wrapper.findAll(".node").length).toBe(5)
    expect(wrapper.text()).toContain("Root")
    expect(wrapper.text()).toContain("A1")
  })
})

import {createLocalVue, shallowMount} from "@vue/test-utils"
import Vuex from "vuex"
import VueRouter from "vue-router"
import Home from "../../src/views/Home.vue"

const localVue = createLocalVue()
localVue.use(Vuex)
localVue.use(VueRouter)

describe("Home", () => {
  it("renders main header and result sections", () => {
    const store = new Vuex.Store({
      state: {
        mediaFile: {src: "http://test/video.mp4", type: "video"},
        isAnalyzing: false,
        showResults: true,
      },
    })
    const router = new VueRouter()

    const wrapper = shallowMount(Home, {
      localVue,
      store,
      router,
      stubs: ["FileUploader", "ImageProcessor", "MediaPlayer", "SummaryPanel", "MindMap"],
    })

    expect(wrapper.text()).toContain("VedioToMind")
    expect(wrapper.findComponent({name: "SummaryPanel"}).exists()).toBe(true)
    expect(wrapper.findComponent({name: "MindMap"}).exists()).toBe(true)
  })
})

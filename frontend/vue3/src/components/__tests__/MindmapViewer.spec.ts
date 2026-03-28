import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createTestingPinia } from '@pinia/testing';
import MindmapViewer from '../MindmapViewer.vue';
import { useMindmapStore } from '../../stores/mindmap';
import { Spin, Alert, Empty } from 'ant-design-vue';

// Mock ant-design-vue components if needed, but shallowMount might be enough
// For now, let's try to mount and see if it renders based on store state

describe('MindmapViewer', () => {
  it('renders loading state', () => {
    const wrapper = mount(MindmapViewer, {
      global: {
        plugins: [
          createTestingPinia({
            initialState: {
              mindmap: {
                loading: true,
                error: null,
                mindmapUrl: '',
              },
            },
            createSpy: vi.fn,
          }),
        ],
        components: {
          'a-spin': Spin,
          'a-alert': Alert,
          'a-empty': Empty,
          'a-image': { template: '<img />' } // Mock Image component
        }
      },
    });

    expect(wrapper.find('.loading-container').exists()).toBe(true);
    expect(wrapper.text()).toContain('正在处理视频生成思维导图');
  });

  it('renders error state', () => {
    const wrapper = mount(MindmapViewer, {
      global: {
        plugins: [
          createTestingPinia({
            initialState: {
              mindmap: {
                loading: false,
                error: 'Test Error',
                mindmapUrl: '',
              },
            },
            createSpy: vi.fn,
          }),
        ],
        components: {
            'a-spin': Spin,
            'a-alert': Alert,
            'a-empty': Empty,
            'a-image': { template: '<img />' }
        }
      },
    });

    expect(wrapper.find('.error-container').exists()).toBe(true);
    expect(wrapper.text()).toContain('Test Error');
  });

  it('renders mindmap image', () => {
    const wrapper = mount(MindmapViewer, {
      global: {
        plugins: [
          createTestingPinia({
            initialState: {
              mindmap: {
                loading: false,
                error: null,
                mindmapUrl: 'http://test.com/image.png',
              },
            },
            createSpy: vi.fn,
          }),
        ],
        components: {
            'a-spin': Spin,
            'a-alert': Alert,
            'a-empty': Empty,
            'a-image': { template: '<img :src="$attrs.src" />' }
        }
      },
    });

    expect(wrapper.find('.image-container').exists()).toBe(true);
    const img = wrapper.find('img');
    expect(img.exists()).toBe(true);
    expect(img.attributes('src')).toBe('http://test.com/image.png');
  });
});
